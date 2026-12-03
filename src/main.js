import { app, BrowserWindow, clipboard, crashReporter, dialog, globalShortcut, ipcMain, Menu, safeStorage, screen, shell } from "electron";
import path from "node:path";
import fs from "node:fs/promises";
import { cpSync, existsSync, readFileSync } from "node:fs";
import chokidar from "chokidar";
import { randomUUID } from "node:crypto";
import { applyQuickEdit } from "./quick-edit.js";
import stateFactory from "./utils/state.js";
import {
	convertMarkdown,
	readRawMarkdown,
	readCuePhrases,
	isRichFile,
	SCRIPT_EXTENSIONS
} from "./utils/content.js";
import { buildMenus } from "./menus.js";
import { createSlotClearAction } from "./clear-slot.js";
import { setSectionTargets } from "./utils/targets.js";
import { createPad } from "./pad.js";
import { normalisePadLayout, controlAction, controlView } from "./client/control-actions.js";
import { createControl } from "./control.js";
import { createHeadGuide } from "./head-guide.js";
import { createPreRecord } from "./pre-record.js";
import { PREPARATION_COMMANDS, preparationBlockReason } from "./client/controller-workflow.js";
import { connectDialogVoice } from "./dialog-voice.js";
import { createUtilityWindows } from "./utility-windows.js";
import { captureOverride, protectWindow, setCaptureOverride, trackCaptureWindow } from "./capture-policy.js";
import { settingsValues } from "./settings-values.js";
import { APPEARANCE_DEFAULTS, normaliseReadingTheme, normaliseReadingThemes, upgradeReadingAppearance } from "./client/reading-appearance.js";
import { INTERFACE_DEFAULTS, upgradeInterfaceSettings } from "./client/interface-state.js";
import { readReadingTheme, writeReadingTheme } from "./reading-theme-files.js";
import { readScriptSnapshot } from "./script-snapshot.js";
import { createSpeech } from "./speech.js";
import { createAgentKit, nodeStatus } from "./components.js";
import { mcpConfigurations, checkMcpConnection } from "./mcp-setup.js";
import { createDefaultsRestore, shippedState, resetBlocked } from "./restore-defaults.js";
import { createExternalComponents } from "./external-components.js";
import { normaliseMappings } from "./client/input-mappings.js";
import { createGuide } from "./guide.js";
import { createGoogleDocs, GOOGLE_DOC_MESSAGES } from "./google-docs.js";
import { takeLogCsv } from "./client/take-log.js";
import { editPack } from "./client/edit-pack.js";
import { createRecordingReview } from "./recording-review.js";
import { reviewedLog } from "./recording-review-store.js";
import { centredDisplayWindow, fitInside, keepTopReachable, sameRect } from "./utils/fit.js";
import { isNewer } from "./utils/version.js";
import { startRemoteServer, newToken } from "./remote.js";
import { createStreamDeckDiscovery } from "./stream-deck-discovery.js";
import { createStreamDeckPeer, streamDeckContract } from "./stream-deck-compatibility.js";
import { heardReport } from "./heard-report.js";
import { deleteRecording, listRecordings, readRecording, recordingAudio, recordingPack, updateRecording, zipFiles } from "./recordings.js";
import { startPhoneServer, newPhoneKey, lanAddress } from "./phone.js";
import QRCode from "qrcode";
import { createObs, obsAddress } from "./obs.js";
import { createObsCredentials } from "./obs-credentials.js";
import { createObsLedger } from "./obs-ledger.js";
import { createRecordedSlate } from "./recorded-slate.js";
import { obsPosition } from "./client/obs-position.js";
import { allowMcpRequest } from "./mcp-permissions.js";
import {
	serialize as serializeSettings,
	parse as parseSettings,
	pickKnown
} from "./utils/settings-file.js";

const __dirname = import.meta.dirname; // eslint-disable-line n/no-unsupported-features/node-builtins
app.on( "browser-window-created", ( _event, win ) => trackCaptureWindow( win ) );

const MAX_RECENT_FILES = 10;
const scriptSnapshots = new Map();
function sendScriptContent( win, html ) {
	win.webContents.send( "content", html, scriptSnapshots.get( html ) ?? null );
}
async function readAndConvertScript( file ) {
	const snapshot = await readScriptSnapshot( file );
	if ( !snapshot ) return null;
	scriptSnapshots.set( snapshot.html, snapshot );
	if ( scriptSnapshots.size > 20 ) scriptSnapshots.delete( scriptSnapshots.keys().next().value );
	return snapshot.html;
}

// Help > User Guide: the pages in docs/guide, in their own window.
const guide = createGuide( { dir: __dirname, dialogParent: () => utilityWindows.dialogParent(), getSettings: () => settings, saveSettings: partial => updateSettings( partial ) } );
// Scripts from Google Docs links, kept in the app's folder.
const googleDocs = createGoogleDocs( { dir: app.getPath( "userData" ) } );
ipcMain.on( "openGuide", ( _event, page ) => guide.open( page ) );

// The latest release on GitHub, compared with this version. The releases
// page redirects to the newest release's page, which names its version; it
// has no hourly limit, unlike GitHub's API.
const LATEST_RELEASE = "https://github.com/JoJo-1965/sightline-prompter/releases/latest";

async function latestRelease() {
	const current = app.getVersion();
	try {
		const res = await fetch( LATEST_RELEASE, {
			method: "HEAD",
			redirect: "follow",
			headers: { "User-Agent": `Sightline-Prompter/${ current }` },
			signal: AbortSignal.timeout( 10000 )
		} );
		const latest = res.url.match( /\/tag\/v?([^/?#]+)/ )?.[1];
		if ( !res.ok || !latest ) throw new Error( `GitHub said ${ res.status }` );
		return { current, latest, newer: isNewer( latest, current ) };
	} catch ( err ) {
		return { current, error: err.message };
	}
}

// Help > Copy the AI script prompt: the part of docs/AI-SCRIPT-BRIEF.md below
// the first rule, ready to paste into ChatGPT, Claude or Gemini.
async function copyAiPrompt( win ) {
	try {
		const brief = await fs.readFile(
			path.join( __dirname, "..", "docs", "AI-SCRIPT-BRIEF.md" ),
			"utf-8"
		);
		const prompt = brief.replace( /\r\n/g, "\n" ).split( /\n---\n/ ).slice( 1 ).join( "\n---\n" ).trim();
		clipboard.writeText( prompt );
		win?.webContents.send(
			"toast",
			"AI script prompt copied: paste it into ChatGPT, Claude or Gemini, then describe your script"
		);
	} catch ( err ) {
		console.log( "AI prompt:", err.message );
		win?.webContents.send( "toast", "Couldn't copy the AI script prompt" );
	}
}

// Recording settings, edited on the Settings page and persisted as `settings` in app state.
const defaultSettings = {
	...APPEARANCE_DEFAULTS,
	...INTERFACE_DEFAULTS,
	scrollMode: "steady", // "steady" (fixed words per minute) or "voice" (follows what you say)
	startFromSectionHeading: false,
	voiceEngine: "local", // "local" (on this computer) or "deepgram" (online, needs a key)
	voiceCommands: "voice", // "Prompter, pause": "voice" (voice mode), "always" (steady too) or "off"
	wakeWord: "prompter", // prompter, computer, teleprompter or director
	traceCommands: false, // opt-in local recognised-text diagnostics for wake-word listening
	// Settings > Voice > Your words: [{ word: "Moshe", heard: [ "marsha" ] }]
	wordFixes: [],
	scratchAudio: false, // Settings > Scrolling: a scratch audio track for syncing (scratch-audio.js)
	takeLoudness: "voice", // Settings > Scrolling: measure each take's loudness: voice (when the mic is on anyway), always or off (level-meter.js)
	soundCheckDuringTakes: false, // Settings > Voice: keep the sound-check meter on screen while a take runs
	soundAlike: true, // ...and words that sound like script words or commands count as them
	commandWords: [], // ...and your own forms of the wake word and commands: [{ id: "wake", heard: [ … ] }]
	steadyWpm: 140,
	countdown: 3,
	slate: "off", // at the start of each take: "beep" (flash and beep), "flash" or "off"
	directions: "dim", // "dim", "hide" or "normal" for [bracketed] directions
	hudCues: true,
	hideSupportReminder: false,
	supportReminderVersion: app.getVersion(),
	showReadingMarker: true,
	highlightSentence: true, // light up the sentence you're on (the next to say, in voice mode)
	readingLine: 33, // % from the top of the window
	alwaysOnTop: false,
	checkUpdates: true, // look for a newer release on GitHub when the app starts
	// Settings > About: a step-by-step trail in sightline.log, for tracking down a
	// problem. On by default for now (Joanne, 29 Oct), until there's telemetry.
	debugMode: true,
	highlightCues: true,
	cuesFile: null,
	eyeLine: false,
	eyeLineWidth: 45, // % of the screen
	eyeLineHeight: 40,
	eyeLineReadingLine: 15,
	marginX: 3, // % of the window width, each side
	marginTop: 0, // % of the window height where text fades out
	marginBottom: 0,
	lineHeight: 1.3,
	headingLineHeight: 1.3,
	directionLineHeight: 1.3,
	headingScale: 1, // section headings, as a share of their usual size next to the text
	directionScale: 1, // inline directions, independently of headings and production notes
	directionColour: "", // empty follows the theme and direction visibility choice
	productionNoteScale: 1, // preparation notes, relative to their usual smaller size
	productionNoteLineHeight: 1.4,
	productionNoteColour: "", // empty follows the script theme
	textOpacity: 1, // script text only; the controls stay solid
	backingOnAir: 0.07, // backing while on air: nearly see-through (Backing is the level off air)
	textBrightness: 1, // dims the script without making it see-through
	showDirectives: false, // show {directives} as small tags for checking a script
	followScriptPace: true, // steady scrolling uses the script's {wpm} and {target} pace
	focusBand: false, // dim the lines away from the reading line
	focusStrength: 0.6, // how much the far lines are dimmed (0 to 0.9)
	textEffect: "none", // none, outline or shadow
	theme: "default", // default, yellow, contrast or cream
	scriptFont: "default", // default, atkinson, opendyslexic or verdana
	headingFont: "same", // section headings: same as the text, or one of the fonts above
	onAirLight: true, // ON AIR light while scrolling
	showPacing: true, // pacing light: time and pace against the target
	pointsMode: false, // talking points: one section at a time, no scrolling
	takeSummary: true, // per-section summary when a take stops
	startBeep: false, // a short beep when the countdown ends (off: it would be recorded)
	hideFromCapture: false, // keep the window out of screen sharing and recordings
	showPad: false, // the floating control pad (View menu, Ctrl+Shift+P)
	padLayout: null, // shared button selection/order for the pad and phone
	inputMappings: null, // null uses the default controller buttons; keys override locally
	coachFillers: false, // optional recognised filler/repetition counts in voice takes
	showHeadGuide: false,
	headGuideBounds: null,
	utilityWindowBounds: {},
	headGuideScale: 1,
	headGuideWidth: 1,
	headGuideHeight: 1,
	headGuideTop: 1,
	headGuideBottom: 1,
	headGuideLeft: 1,
	headGuideRight: 1,
	headGuideControlsBounds: null,
	headGuideBackground: 0.12,
	headGuideEyesLocked: false,
	headGuideOpacity: 0.75,
	headGuideColour: "mint",
	headGuideFullscreen: false,
	headGuideChromeless: false,
	headGuideX: 0,
	headGuideY: 0,
	headGuideIdeal: { x: 0, y: 0, scale: 1 },
	headGuideReference: null,
	preRecordMicrophone: "default",
	preRecordCameraId: "default",
	preRecordSource: "camera",
	preRecordScene: "",
	headGuideShowIdeal: true,
	headGuidePlacement: "centre",
	headGuidePlacements: {},
	showControl: false, // the control window for the operator screen (Ctrl+Shift+O)
	controlBounds: null, // where the control window was left
	prompterDisplay: null, // monitor id: open the prompter full screen there
	padX: null, // where the pad was left
	padY: null,
	clickThrough: false, // clicks on the script go to the window behind
	textAlign: "left", // "left" or "center"
	showProgress: true,
	controlsPinned: false, // keep the control bar visible instead of auto-hiding it
	remoteControl: false, // AI / script control over http://127.0.0.1 (see remote.js)
	mcpEnabled: false,
	mcpScripts: false,
	mcpControls: false,
	mcpRecording: false,
	streamDeck: false, // the Stream Deck plugin: buttons only, its own key (stream-deck.json)
	remotePort: 47615,
	remoteDeleteRecordings: false, // the local API may delete recordings (Controls > AI and local API)
	obsEnabled: false,
	obsHost: "127.0.0.1",
	obsPort: 4455,
	obsControls: false, // status only until explicitly allowed
	obsFollowPrompter: false, // optional linked recording lifecycle
	obsMarkers: false,
	obsRecordedSlate: false,
	phoneRemote: false, // phone remote over the home network (Settings > Phone remote)
	phonePort: 47616
};

// Settings that a settings file or the remote API may not change.
const PROTECTED_SETTINGS = [ "preRecordReference", "preRecordMicrophone", "remoteControl", "mcpEnabled", "mcpScripts", "mcpControls", "mcpRecording", "remotePort", "remoteDeleteRecordings", "streamDeck", "phoneRemote", "phonePort", "obsEnabled", "obsHost", "obsPort", "obsControls", "obsFollowPrompter", "obsMarkers", "obsRecordedSlate", "traceCommands", "coachFillers", "speechEnabled", "microphoneEnabled", "padEnabled", "gamepadEnabled", "keyboardMappingsEnabled" ];
PROTECTED_SETTINGS.push( "preRecordCameraId", "preRecordSource", "preRecordScene" );

// Take logs, one per script per day: the recordings library (recordings.js).
const takeLogFolder = () => path.join( app.getPath( "userData" ), "take-logs" );
// The brief for editing agents, the edit pack's README.
async function editPackBrief() {
	try {
		return await fs.readFile( path.join( __dirname, "..", "docs", "EDIT-PACK.md" ), "utf-8" );
	} catch {
		return ""; // the pack is still useful without its brief
	}
}

const SLOT_COUNT = 9;

const defaultConfig = {
	width: 800,
	height: 600,
	fontSize: 3,
	opacity: 1, // off air: an ordinary solid window
	mirrored: "off",
	recentFiles: [],
	deepgramApiKey: null,
	autoScrollSpeed: 1,
	audioDeviceId: null,
	settings: defaultSettings,
	normalBounds: null,
	slots: [], // script slots: { path, scrollY, section } or null
	activeSlot: 0
};

// A short log of problems (hangs, crashes, page errors), kept to the last
// 200 kB, for looking into a freeze afterwards. Nothing leaves the computer.
let problemLog = Promise.resolve();
function logProblem( text ) {
	const file = path.join( app.getPath( "userData" ), "sightline.log" );
	const line = `${ new Date().toISOString() } ${ app.getVersion() } ${ text }\n`;
	problemLog = problemLog.then( async () => {
		try {
			const size = ( await fs.stat( file ).catch( () => null ) )?.size ?? 0;
			if ( size > 200000 ) {
				const kept = ( await fs.readFile( file, "utf8" ) ).slice( -100000 );
				await fs.writeFile( file, kept.slice( kept.indexOf( "\n" ) + 1 ) );
			}
			await fs.appendFile( file, line );
		} catch {
			// a log that can't be written mustn't cause trouble of its own
		}
	} );
}
// Crash dumps stay on this computer (Crashpad in Sightline's folder), for
// looking into a crash; nothing is uploaded.
crashReporter.start( { uploadToServer: false } );

// Any of Electron's helper processes stopping (the GPU, audio or network
// service): a freeze with no error is often the GPU process going down.
app.on( "child-process-gone", ( _event, details ) =>
	logProblem( `Helper process stopped: ${ details.type } ${ details.reason } (exit ${ details.exitCode })${ details.name ? ` ${ details.name }` : "" }` )
);

// The page's own trail (debugLog in the preload): its errors always, the
// step-by-step trail only in debug mode (Settings > About).
ipcMain.on( "debugLog", ( _event, text ) => {
	if ( typeof text !== "string" ) return;
	const problem = /^(error|unhandled rejection)\b/.test( text );
	if ( problem || settings.debugMode || /^\[microphone(?: meter| scratch)?\]/.test( text ) ) logProblem( `page: ${ text.slice( 0, 500 ) }` );
} );

// Settings > Debug > Support logs: the log, with what this computer
// and Sightline look like, in one file to attach to an issue or an email. No
// scripts, keys, word lists or audio; nothing is sent by itself.
ipcMain.handle( "saveSupportLog", async ( event ) => {
	const win = BrowserWindow.fromWebContents( event.sender );
	const date = new Date().toISOString().slice( 0, 10 );
	const { canceled, filePath } = await dialog.showSaveDialog( utilityWindows?.dialogParent() ?? win, {
		title: "Save a log for support",
		defaultPath: path.join( app.getPath( "documents" ), `Sightline support log ${ date }.txt` ),
		filters: [ { name: "Text", extensions: [ "txt" ] } ]
	} );
	if ( canceled || !filePath ) return null;
	await problemLog;
	const log = await fs.readFile( path.join( app.getPath( "userData" ), "sightline.log" ), "utf8" ).catch( () => "(no problems logged yet)\n" );
	const displays = screen.getAllDisplays().map( d => `${ d.size.width }x${ d.size.height }@${ d.scaleFactor } at ${ d.bounds.x },${ d.bounds.y }${ d.label ? ` (${ d.label })` : "" }` );
	const gpu = app.getGPUFeatureStatus();
	// Which features are on, never their keys, paths or word lists.
	const shown = [ "scrollMode", "voiceEngine", "voiceCommands", "wakeWord", "slate", "scratchAudio", "takeLoudness", "remoteControl", "streamDeck", "phoneRemote", "hideFromCapture", "clickThrough", "eyeLine", "alwaysOnTop", "showControl", "showPad", "prompterDisplay", "debugMode" ];
	const header = [
		"Sightline Prompter support log",
		`Saved ${ new Date().toISOString() }`,
		`Sightline ${ app.getVersion() }${ app.isPackaged ? "" : " (running from source)" }, Electron ${ process.versions.electron }, ${ process.platform } ${ process.getSystemVersion() } ${ process.arch }`,
		`Displays: ${ displays.join( "; " ) }`,
		`Graphics: compositing ${ gpu.gpu_compositing }, rasterization ${ gpu.rasterization }`,
		`Debug capture override: ${ captureOverride() ? "on" : "off" }`,
		`Settings: ${ shown.map( k => `${ k }=${ JSON.stringify( settings[k] ?? null ) }` ).join( ", " ) }`,
		"",
		"Log (newest last):",
		""
	].join( "\n" );
	await fs.writeFile( filePath, header + log );
	shell.showItemInFolder( filePath );
	return filePath;
} );

process.on( "uncaughtException", ( err ) => {
	console.error( err );
	logProblem( `Main process error: ${ err?.stack ?? err }` );
} );

// The app was renamed from Electron Teleprompter: on first launch, bring the
// old settings, slots and saved scripts across so nothing is lost.
function migrateOldAppData() {
	const newDir = app.getPath( "userData" );
	const oldDir = path.join( app.getPath( "appData" ), "Electron Teleprompter" );
	if ( existsSync( path.join( newDir, "app-state.json" ) ) || !existsSync( oldDir ) ) return;
	try {
		for ( const name of [ "app-state.json", "scripts" ] ) {
			const from = path.join( oldDir, name );
			if ( existsSync( from ) ) cpSync( from, path.join( newDir, name ), { recursive: true } );
		}
	} catch ( err ) {
		console.log( "Could not copy settings from Electron Teleprompter:", err );
	}
}
migrateOldAppData();

const stateManager = stateFactory( defaultConfig );

// Sample scripts shipped in src/samples, for onboarding and testing.
export const SAMPLE_SCRIPTS = [
	{ file: "welcome.md", label: "Start here: Sightline feature tour" },
	{ file: "rc14-controllers-and-mcp.md", label: "RC14: controller and MCP consistency" },
	{ file: "rc15-recording-review-and-setup.md", label: "RC15: recording evidence and useful setup" },
	{ file: "rc13-authoring-and-overlays.md", label: "RC13: authoring, reading modes and call overlays" },
	{ file: "voice-and-stops.md", label: "Voice control, stops and countdowns" },
	{ file: "rc12-audio-and-dialogs.md", label: "RC12: audio, dialog voice and quick-edit rehearsal" },
	{ file: "recording-preview.md", label: "Recording preview: preparation, modes and handover" },
	{ file: "pointing-cues.md", label: "Pointing and graphic cues" },
	{ file: "hud-cues.md", label: "HUD cues and pointing targets" },
	{ file: "spoken-heading-lead-in.md", label: "A natural start: spoken section headings" },
	{ file: "prepare-to-record.md", label: "Framing, audio and reference" },
	{ file: "acceptance-main.md", label: "Recording walkthrough: module A" },
	{ file: "acceptance-module-change.md", label: "Recording walkthrough: module B" },
	{ file: "batch-module.md", label: "Batch recording, section by section" },
	{ file: "single-take.md", label: "Single continuous take" },
	{ file: "notes.md", label: "Notes, a page at a time" },
	{ file: "talking-points.md", label: "Notes, one section per page" },
	{ file: "formatting-test.md", label: "Formatting test" },
	{ file: "plain-text-sections.txt", label: "Plain-text sections" }
];
let openSampleRef = null;
let watcher;
let watcherPaused = false;
let quickEditSession = null;
let lastQuickEditWrite = null;

let currentFontSize = defaultConfig.fontSize;
let currentOpacity = defaultConfig.opacity;
let currentMirrored = defaultConfig.mirrored;
let currentDeepgramApiKey = null;
let currentAutoScrollSpeed = defaultConfig.autoScrollSpeed;
let currentAudioDeviceId = null;
let settings = { ...defaultSettings };
let normalBounds = null; // window bounds to restore when leaving eye-line mode
let preMaxBounds = null; // normal window bounds while maximised or full screen
let windowMode = "normal"; // "normal", "maximized" or "fullscreen" (done by hand: see setWindowRect)

function setWindowMode( win, mode ) {
	windowMode = mode;
	if ( process.platform !== "win32" ) return;

	// Chromium can treat a screen-sized overlay as covering browser video.
	// Use one step below full native opacity to test its translucency handling.
	const opacity = mode === "normal" ? 1 : 254 / 255;
	if ( win.getOpacity() !== opacity ) win.setOpacity( opacity );
}
let slots = Array( SLOT_COUNT ).fill( null );
let activeSlot = 0;
let cuePhrases = [];
let recentFiles = [];
let currentFilePath = null;
let hasUnsavedChanges = false;
let isClosing = false;
let refreshMenus = () => {};
let remoteToken = null;
let mcpToken = null;
let streamDeckToken = null; // Settings > Controls > Stream Deck: buttons only
let phoneKey = null;
let phoneServer = null;
let phoneError = null;
let remoteServer = null;
let remoteError = null;
let rendererStatus = {};
let onSettingsChanged = () => {};
let controlPad = null;
let controlWindow = null;
let framingGuide = null;
let utilityWindows = null;
let obs = null;
let obsPassword = "";
let obsCredentials = null;
let restoringDefaults = false;
let stateWrites = Promise.resolve();
let recordedSlate = null;
let recordedSlateUrl = null;
function syncObsSettings() {
	if ( !settings.obsEnabled || !settings.obsControls || !settings.obsRecordedSlate ) {
		recordedSlate?.close();
		recordedSlateUrl = null;
	}
	return obs?.configure( { enabled: settings.obsEnabled, host: settings.obsHost, port: settings.obsPort, password: settings.obsEnabled ? obsPassword : "", controls: settings.obsControls, markers: settings.obsMarkers, recordedSlate: settings.obsRecordedSlate } ).catch( () => {} );
}

function addRecentFile( filePath ) {
	recentFiles = [ filePath, ...recentFiles.filter( f => f !== filePath ) ].slice(
		0,
		MAX_RECENT_FILES
	);
}

const saveState = async ( win ) => {
	if ( restoringDefaults ) return;
	// In eye-line mode, maximised or full screen, remember the normal window so it comes back.
	let bounds;
	if ( settings.eyeLine && normalBounds ) {
		bounds = normalBounds;
	} else if ( preMaxBounds ) {
		bounds = preMaxBounds;
	} else {
		bounds = win.getBounds();
	}

	const snapshot = structuredClone( {
		width: bounds.width,
		height: bounds.height,
		x: bounds.x,
		y: bounds.y,
		fontSize: currentFontSize,
		opacity: currentOpacity,
		mirrored: currentMirrored,
		recentFiles,
		deepgramApiKey: currentDeepgramApiKey,
		autoScrollSpeed: currentAutoScrollSpeed,
		audioDeviceId: currentAudioDeviceId,
		remoteToken,
		streamDeckToken,
		phoneKey,
		settings,
		normalBounds,
		slots,
		activeSlot
	} );
	stateWrites = stateWrites.catch( () => {} ).then( () => stateManager.writeAppState( snapshot ) );
	return stateWrites;
};

function eyeLineBounds( win ) {
	const area = screen.getDisplayMatching( win.getBounds() ).workArea;
	const width = Math.round( ( area.width * settings.eyeLineWidth ) / 100 );
	const height = Math.round( ( area.height * settings.eyeLineHeight ) / 100 );
	return {
		x: area.x + Math.round( ( area.width - width ) / 2 ),
		y: area.y,
		width,
		height
	};
}

// Eye-line mode: a strip at the top-centre of the screen, just under the webcam, kept on top.
function applyWindowSettings( win, wasEyeLine ) {
	if ( settings.eyeLine ) {
		if ( !wasEyeLine ) {
			normalBounds = preMaxBounds ?? win.getBounds();
			preMaxBounds = null;
			setWindowMode( win, "normal" );
		}
		win.setBounds( eyeLineBounds( win ) );
	} else if ( wasEyeLine && normalBounds ) {
		win.setBounds( fitInside( normalBounds, screen.getDisplayMatching( normalBounds ).workArea ) );
		normalBounds = null;
	}
	win.setAlwaysOnTop( settings.eyeLine || settings.alwaysOnTop, "floating" );
	protectWindow( win, !!settings.hideFromCapture );
	// Click-through: the renderer turns mouse events back on while the pointer
	// is over the control bar or a panel, so the controls stay usable.
	win.setIgnoreMouseEvents( !!settings.clickThrough, { forward: true } );
	framingGuide?.restack();
	utilityWindows?.apply();
}

const emptySlotHtml = index =>
	`<h1>Slot ${ index + 1 } is empty</h1>`
	+ "<p>Open a script with Ctrl+O, the Open button, or drop a file onto this window. "
	+ "It goes into this slot, and Ctrl+1 to Ctrl+9 swap between slots.</p>";

// When this version was released (package.json "releaseDate"; update it with the version).
function releaseDate() {
	try {
		const pkg = JSON.parse( readFileSync( path.join( __dirname, "..", "package.json" ), "utf8" ) );
		return pkg.releaseDate ?? null;
	} catch {
		return null;
	}
}

// Monitors for the prompter, numbered as Windows numbers them in Display settings.
function displayList() {
	const primary = screen.getPrimaryDisplay().id;
	return screen.getAllDisplays().map( ( d, i ) => ( {
		id: d.id,
		label: `${ i + 1 }: ${ d.label || "Monitor" } · ${ d.size.width }×${ d.size.height }${ d.id === primary ? " (main)" : "" }`
	} ) );
}

let preRecord = null;
const createWindow = ( state ) => {
	const win = new BrowserWindow( {
		width: state.width,
		height: state.height,
		...( state.x != null && state.y != null ? { x: state.x, y: state.y } : {} ),
		center: state.x == null,
		webPreferences: {
			nodeIntegration: false,
			sandbox: false,
			preload: path.join( __dirname, "client", "teleprompter-preload.mjs" )
		},
		transparent: true,
		frame: false,
		// Installed builds take the icon from the app; running from source needs it here.
		...( app.isPackaged ? {} : { icon: path.join( __dirname, "..", "build", "icon.png" ) } )
	} );

	win.webContents.session.setPermissionRequestHandler(
		( _wc, permission, callback ) => {
			callback( permission === "media" );
		}
	);

	connectDialogVoice( win, __dirname );
	utilityWindows = createUtilityWindows( { dir: __dirname, prompter: win, getSettings: () => settings, saveSettings: partial => updateSettings( partial ) } );
	win.on( "closed", () => utilityWindows.dispose() );
	win.webContents.on( "did-create-window", ( child, details ) => utilityWindows.didCreate( child, details ) );
	win.loadFile( path.join( __dirname, "client", "teleprompter.html" ) );
	// Links (About page) open in the browser; the window itself never navigates away.
	win.webContents.setWindowOpenHandler( ( details ) => {
		const internal = utilityWindows.openHandler( details );
		if ( internal ) return internal;
		const { url } = details;
		if ( /^https:\/\//.test( url ) ) shell.openExternal( url );
		return { action: "deny" };
	} );
	win.webContents.on( "will-navigate", e => e.preventDefault() );

	// If the prompter stops responding, say so and offer to reload it, rather
	// than leave a frozen window to be killed. Hangs, crashes and the page's
	// own errors go in a small log (sightline.log in Sightline's folder), so a
	// freeze can be looked into afterwards.
	let askingAboutHang = false;
	win.on( "unresponsive", async () => {
		logProblem( "The prompter stopped responding" );
		if ( askingAboutHang ) return;
		askingAboutHang = true;
		const { response } = await dialog.showMessageBox( win, {
			type: "warning",
			buttons: [ "Wait", "Reload" ],
			defaultId: 0,
			cancelId: 0,
			message: "Sightline isn't responding",
			detail: "Wait a moment, or reload the prompter. Reloading keeps your scripts and settings, but loses changes in the editor that haven't been saved."
		} );
		askingAboutHang = false;
		if ( response === 1 && !win.isDestroyed() ) {
			logProblem( "Reloaded after a hang" );
			win.webContents.reload();
		}
	} );
	win.on( "responsive", () => logProblem( "The prompter is responding again" ) );
	win.webContents.on( "render-process-gone", ( _event, details ) =>
		logProblem( `The prompter's page stopped: ${ details?.reason ?? "unknown" }` )
	);
	win.webContents.on( "console-message", ( event ) => {
		if ( event.level !== "error" ) return;
		const file = String( event.sourceId ?? "" ).split( "/" ).pop();
		logProblem( `Page error: ${ event.message } (${ file }:${ event.lineNumber ?? "" })` );
	} );

	win.webContents.on( "did-finish-load", () => {
		win.webContents.send( "fontSize", state.fontSize || defaultConfig.fontSize );
		win.webContents.send( "opacity", state.opacity ?? defaultConfig.opacity );
		win.webContents.send( "mirrored", state.mirrored || "off" );
		win.webContents.send(
			"autoScrollSpeed",
			state.autoScrollSpeed ?? defaultConfig.autoScrollSpeed
		);
		sendSettings();
		sendSlots();
		sendWindowState();
		win.webContents.send( "cuePhrases", cuePhrases );
		if ( state.showGettingStarted ) {
			state.showGettingStarted = false;
			win.webContents.send( "gettingStartedOffer" );
		}
	} );

	function sendSettings() {
		win.webContents.send( "settings", {
			...settings,
			hasDeepgramKey: !!currentDeepgramApiKey
		} );
	}

	const obsSnapshot = () => ( { ...obs.state(), recordedSlate: recordedSlate.state() } );
	recordedSlate = createRecordedSlate( { onState: () => {
		if ( obs && !win.isDestroyed() ) win.webContents.send( "obsState", obsSnapshot() );
	} } );
	obs = createObs( { onState: ( state ) => {
		preRecord?.sync();
		if ( !win.isDestroyed() ) win.webContents.send( "obsState", { ...state, recordedSlate: recordedSlate.state() } );
		recordObsHistory( state );
	} } );
	win.on( "closed", () => {
		obs.dispose();
		recordedSlate.close();
	} );
	ipcMain.handle( "obs", async ( event, action, value ) => {
		if ( event.sender !== win.webContents ) return { ok: false, error: "Use OBS from the prompter" };
		try {
			if ( action === "status" ) return { ok: true, state: obsSnapshot(), hasPassword: await obsCredentials.hasSaved() };
			if ( action === "slate-prepare" || action === "slate" ) {
				if ( !settings.obsEnabled || !settings.obsControls || !settings.obsRecordedSlate ) throw new Error( "Enable OBS recording controls and the recorded slate, then Apply" );
				if ( ![ "127.0.0.1", "localhost", "::1", "[::1]" ].includes( settings.obsHost.toLowerCase() ) ) throw new Error( "Recorded slate needs OBS on this computer" );
				if ( action === "slate-prepare" ) {
					recordedSlateUrl = await recordedSlate.preparePage( path.join( app.getPath( "userData" ), "obs-recorded-sync.html" ) );
					const route = await obs.slateRoute( recordedSlateUrl, true );
					const deadline = Date.now() + 5000;
					while ( !recordedSlate.state().ready && Date.now() < deadline ) await new Promise( r => setTimeout( r, 100 ) );
					if ( !recordedSlate.state().ready ) throw new Error( "The OBS browser source is not ready; check its visibility and audio, then prepare again" );
					return { ok: true, route, state: obsSnapshot() };
				}
				if ( !recordedSlateUrl ) throw new Error( "Prepare the recorded slate in Settings > OBS first" );
				const route = await obs.slateRoute( recordedSlateUrl );
				await obs.command( "test" );
				const before = obs.state();
				const slate = await recordedSlate.play( value );
				await obs.slateRoute( recordedSlateUrl );
				if ( obs.state().recordingId !== before.recordingId ) throw new Error( "The OBS recording changed during the slate; check the recorded file" );
				return { ok: true, slate: { ...slate, ...route, recordingId: before.recordingId, outputPath: before.outputPath, observedAt: before.durationObservedAt, outputDuration: before.outputDuration, obs: obsPosition( before, Date.parse( slate.renderedAt ) ) }, state: obsSnapshot() };
			}
			await obs.command( action, value );
			return { ok: true, state: obsSnapshot() };
		} catch ( error ) {
			return { ok: false, error: error.message, state: obsSnapshot() };
		}
	} );
	let setupDirectory = null;
	ipcMain.handle( "obsSetup", async ( event, action, value ) => {
		if ( event.sender !== win.webContents ) return { ok: false, error: "Use OBS setup from Sightline" };
		try {
			if ( !settings.obsEnabled || ![ "127.0.0.1", "localhost", "::1", "[::1]" ].includes( settings.obsHost.toLowerCase() ) ) throw new Error( "Enable and connect OBS on this computer first. Remote OBS can use the configuration guide." );
			if ( action === "folder" ) {
				const chosen = await dialog.showOpenDialog( utilityWindows.dialogParent(), { title: "OBS recording folder", properties: [ "openDirectory", "createDirectory" ] } );
				if ( chosen.canceled ) return { ok: true, cancelled: true };
				await fs.access( chosen.filePaths[0], 2 );
				setupDirectory = chosen.filePaths[0];
				return { ok: true, directoryLabel: path.basename( setupDirectory ) };
			}
			if ( action === "plan" && !setupDirectory ) throw new Error( "Choose a recording folder first" );
			const result = await obs.setup( action, action === "plan" ? { choices: value, directory: setupDirectory } : value );
			return { ok: true, result };
		} catch ( error ) {
			return { ok: false, error: error.message };
		}
	} );
	ipcMain.handle( "saveObsSettings", async ( event, options ) => {
		if ( event.sender !== win.webContents ) return { ok: false, error: "Use OBS settings in the prompter" };
		try {
			if ( !options || typeof options !== "object" ) throw new Error( "Check the OBS settings" );
			const host = String( options.host ?? "127.0.0.1" ).trim();
			const port = Number( options.port );
			obsAddress( host, port );
			if ( Object.hasOwn( options, "followPrompter" ) && options.followPrompter !== settings.obsFollowPrompter && [ "recording", "paused" ].includes( obs.state().recording ) ) throw new Error( "Finish recording before changing linked recording mode" );
			if ( options.password !== undefined || options.clearPassword ) {
				const password = options.clearPassword ? "" : String( options.password );
				if ( password.length > 4096 ) throw new Error( "OBS password is too long" );
				await obsCredentials.write( password );
				obsPassword = password;
			}
			if ( options.enabled && !obsPassword ) obsPassword = await obsCredentials.read();
			if ( !options.enabled ) obsPassword = "";
			await updateSettings( { obsEnabled: options.enabled === true, obsHost: host, obsPort: port, obsControls: options.controls === true, obsFollowPrompter: options.followPrompter ?? settings.obsFollowPrompter, obsMarkers: options.markers === true, obsRecordedSlate: options.recordedSlate === true } );
			return { ok: true, hasPassword: await obsCredentials.hasSaved(), state: obsSnapshot() };
		} catch ( error ) {
			return { ok: false, error: error.message };
		}
	} );

	function sendSlots() {
		win.webContents.send( "slots", {
			active: activeSlot,
			slots: slots.map( s => ( s ? { name: path.basename( s.path ) } : null ) ),
			recent: recentFiles.map( p => ( { path: p, name: path.basename( p ) } ) ),
			samples: SAMPLE_SCRIPTS
		} );
	}

	// --- Window controls ---
	let dragFromDisplayId = null;
	let settlingDisplay = false;
	// Transparent frameless windows don't maximise reliably on Windows, so
	// maximise is done by hand: fill the work area and remember the old bounds.

	function sendWindowState() {
		win.webContents.send( "windowState", {
			maximized: windowMode === "maximized",
			fullScreen: windowMode === "fullscreen",
			bounds: win.getBounds()
		} );
	}

	// Shrinking a transparent window with setBounds alone leaves the page at the
	// old size on Windows, so set the size and position again.
	function setWindowRect( rect ) {
		win.setBounds( rect );
		win.setSize( rect.width, rect.height );
		win.setPosition( rect.x, rect.y );
	}

	async function windowControl( action ) {
		if ( action === "minimize" ) {
			win.minimize();
		} else if ( action === "close" ) {
			win.close();
		} else if ( action === "maximize" || action === "fullscreen" ) {
			const target = action === "maximize" ? "maximized" : "fullscreen";
			if ( windowMode === target ) {
				// Toggle back to the normal window.
				setWindowRect( fitInside( preMaxBounds, screen.getDisplayMatching( preMaxBounds ).workArea ) );
				setWindowMode( win, "normal" );
				preMaxBounds = null;
			} else {
				if ( settings.eyeLine ) await updateSettings( { eyeLine: false } );
				if ( windowMode === "normal" ) preMaxBounds = win.getBounds();
				setWindowMode( win, target );
				const display = screen.getDisplayMatching( preMaxBounds );
				setWindowRect( target === "maximized" ? display.workArea : display.bounds );
			}
			// Full screen sits above the taskbar.
			if ( windowMode === "fullscreen" ) {
				win.setAlwaysOnTop( true, "screen-saver" );
			} else {
				win.setAlwaysOnTop( settings.eyeLine || settings.alwaysOnTop, "floating" );
			}
			utilityWindows?.restack();
		}
		sendWindowState();
		refreshMenus();
	}

	// Full screen on the chosen monitor (Settings > Display, or Window > Prompter Monitor).
	// Leaving full screen (F11) gives a normal window on that monitor.
	function placeOnDisplay() {
		const display = screen.getAllDisplays().find( d => d.id === settings.prompterDisplay );
		if ( !display || settings.eyeLine ) return;
		const current = preMaxBounds ?? win.getBounds();
		const area = display.workArea;
		const width = Math.min( current.width, area.width );
		const height = Math.min( current.height, area.height );
		preMaxBounds = {
			x: area.x + Math.round( ( area.width - width ) / 2 ),
			y: area.y + Math.round( ( area.height - height ) / 2 ),
			width,
			height
		};
		setWindowMode( win, "fullscreen" );
		setWindowRect( display.bounds );
		win.setAlwaysOnTop( true, "screen-saver" );
		sendWindowState();
		refreshMenus();
	}
	ipcMain.on( "getDisplays", () => win.webContents.send( "displays", displayList() ) );
	// Keep the window on screen and its control bar reachable: when it starts,
	// when monitors change, and after it is dragged. Full: shrink and move it
	// fully inside; otherwise only bring the top edge back into view.
	function keepInView( full ) {
		if ( win.isDestroyed() || win.isMinimized() || settings.eyeLine ) return;
		const bounds = win.getBounds();
		const display = screen.getDisplayMatching( bounds );
		let next;
		if ( windowMode === "fullscreen" ) next = display.bounds;
		else if ( windowMode === "maximized" ) next = display.workArea;
		else if ( full ) next = fitInside( bounds, display.workArea );
		else next = keepTopReachable( bounds, display.workArea );
		if ( !sameRect( bounds, next ) ) setWindowRect( next );
	}
	let dragTimer = null;
	// will-move is manual-only on Windows/macOS; setBounds and monitor-menu
	// placement must not be mistaken for a user's cross-screen drag.
	win.on( "will-move", () => {
		if ( !settlingDisplay && dragFromDisplayId == null ) dragFromDisplayId = screen.getDisplayMatching( win.getBounds() ).id;
	} );
	async function finishWindowDrag() {
		if ( settlingDisplay || win.isDestroyed() || win.isMinimized() ) return;
		const previousDisplayId = dragFromDisplayId;
		dragFromDisplayId = null;
		const display = screen.getDisplayMatching( win.getBounds() );
		if ( previousDisplayId == null || display.id === previousDisplayId ) return keepInView( false );
		settlingDisplay = true;
		try {
			setWindowMode( win, "normal" );
			preMaxBounds = null;
			if ( settings.eyeLine || settings.prompterDisplay != null ) await updateSettings( { eyeLine: false, prompterDisplay: null } );
			if ( win.isFullScreen() ) win.setFullScreen( false );
			if ( win.isMaximized() ) win.unmaximize();
			setWindowRect( centredDisplayWindow( display.workArea ) );
			win.setAlwaysOnTop( settings.alwaysOnTop === true, "floating" );
			utilityWindows?.restack();
			sendWindowState();
			refreshMenus();
		} finally {
			settlingDisplay = false;
		}
	}
	win.on( "move", () => {
		clearTimeout( dragTimer );
		if ( process.platform !== "win32" ) dragTimer = setTimeout( finishWindowDrag, 400 );
	} );
	if ( process.platform === "win32" ) win.on( "moved", finishWindowDrag );
	screen.on( "display-metrics-changed", () => keepInView( true ) );

	for ( const event of [ "display-added", "display-removed" ] ) {
		screen.on( event, () => {
			if ( event === "display-removed" ) setTimeout( () => keepInView( true ), 300 );
			refreshMenus();
			if ( !win.isDestroyed() ) win.webContents.send( "displays", displayList() );
		} );
	}

	async function updateSettings( partial ) {
		const wasEyeLine = settings.eyeLine;
		const moveTo
			= "prompterDisplay" in partial && partial.prompterDisplay !== settings.prompterDisplay;
		const cuesChanged
			= "cuesFile" in partial && partial.cuesFile !== settings.cuesFile;
		settings = { ...settings, ...partial };
		applyWindowSettings( win, wasEyeLine );
		if ( moveTo ) placeOnDisplay();
		else if ( windowMode === "fullscreen" ) win.setAlwaysOnTop( true, "screen-saver" );
		if ( cuesChanged ) {
			cuePhrases = await readCuePhrases( settings.cuesFile );
			win.webContents.send( "cuePhrases", cuePhrases );
		}
		sendSettings();
		refreshMenus();
		onSettingsChanged();
		await saveState( win );
	}

	win.on( "close", async ( event ) => {
		if ( !isClosing && utilityWindows?.isDirty() ) {
			event.preventDefault();
			utilityWindows.requestClose( "settings", true );
			return;
		}
		if ( isClosing ) {
			await saveState( win );
			return;
		}
		if ( hasUnsavedChanges ) {
			event.preventDefault();
			const result = await dialog.showMessageBox( win, {
				type: "warning",
				buttons: [ "Save", "Don't Save", "Cancel" ],
				defaultId: 0,
				cancelId: 2,
				message: "You have unsaved changes.",
				detail: "Do you want to save your changes before closing?"
			} );
			if ( result.response === 0 ) {
				// Save — tell renderer to save, then we'll close via saveAndClose IPC
				win.webContents.send( "requestSaveBeforeClose" );
			} else if ( result.response === 1 ) {
				// Don't Save — close without saving
				isClosing = true;
				win.close();
			}
			// Cancel (2) — do nothing, window stays open
		} else {
			await saveState( win );
		}
	} );

	async function watchScriptFile( scriptFile ) {
		if ( watcher ) {
			await watcher.close();
		}
		watcherPaused = false;
		watcher = chokidar.watch( scriptFile );
		watcher.on( "change", async () => {
			if ( watcherPaused ) return;
			if ( lastQuickEditWrite?.file === scriptFile && await readRawMarkdown( scriptFile ) === lastQuickEditWrite.text ) return;
			const md = await readAndConvertScript( scriptFile );
			sendScriptContent( win, md );
		} );
	}

	// Returns false when the reader wants to keep their unsaved edits.
	async function confirmLeave( detail ) {
		if ( !hasUnsavedChanges ) return true;
		const result = await dialog.showMessageBox( win, {
			type: "warning",
			buttons: [ "Save", "Don't Save", "Cancel" ],
			defaultId: 0,
			cancelId: 2,
			message: "You have unsaved changes.",
			detail
		} );
		if ( result.response === 0 ) {
			// Tell renderer to save; the reader can try again after saving
			win.webContents.send( "menuSave" );
			return false;
		}
		if ( result.response === 2 ) return false;
		hasUnsavedChanges = false;
		return true;
	}

	// Opens a script into the active slot; `restore` puts the reader back where they were.
	async function openScriptFile( scriptFile, restore = null ) {
		if (
			!restore
			&& !( await confirmLeave(
				"Do you want to save your changes before opening a new file?"
			) )
		) {
			return null;
		}

		const md = await readAndConvertScript( scriptFile );
		if ( md ) {
			if ( !( await flushRecordingBeforeScriptChange() ) ) return undefined;
			currentFilePath = scriptFile;
			slots[activeSlot] = {
				path: scriptFile,
				scrollY: restore?.scrollY ?? 0,
				section: restore?.section ?? 0
			};
			if ( restore ) win.webContents.send( "restorePosition", restore );
			sendScriptContent( win, md );
			addRecentFile( scriptFile );
			watchScriptFile( scriptFile );
			refreshGoogleDoc( scriptFile );
			sendTakeLog( scriptFile );
			sendSlots();
			refreshMenus();
			await saveState( win );
		}
		return md;
	}

	// A script from a Google Docs link: fetch the latest version in the
	// background. `announce` (File > Reload from Google Docs) reports the
	// outcome either way; otherwise only an update is mentioned.
	async function refreshGoogleDoc( file, announce = false ) {
		const toast = text => win.webContents.send( "toast", text );
		if ( !( await googleDocs.sourceOf( file ) ) ) {
			if ( announce ) toast( "This script isn't from a Google Docs link" );
			return;
		}
		try {
			const changed = await googleDocs.refresh( file, announce );
			if ( changed && currentFilePath === file ) {
				sendScriptContent( win, await readAndConvertScript( file ) );
				toast( "Updated from Google Docs" );
			} else if ( announce ) {
				toast( "Already up to date with Google Docs" );
			}
		} catch ( err ) {
			if ( announce ) toast( GOOGLE_DOC_MESSAGES[err.reason] ?? "Couldn't reach Google Docs" );
		}
	}

	// --- Take log (File > Export Take Log) ---
	// One log per script per day, saved as the takes happen, in the app's
	// take-logs folder: "<script> <yyyy-mm-dd>.json".
	const takeLogDir = takeLogFolder();
	const recordingReview = createRecordingReview( { dir: __dirname, profile: app.getPath( "userData" ), dialogParent: () => utilityWindows.dialogParent(), getSettings: () => settings, saveSettings: partial => updateSettings( partial ),
		busy: () => rendererStatus.scrolling === true || [ "recording", "paused" ].includes( obs?.state().recording ),
		readme: editPackBrief, openGuide: name => guide.open( name ) } );
	win.once( "closed", () => recordingReview.dispose() );
	const today = () => new Date().toLocaleDateString( "en-CA" ); // yyyy-mm-dd
	const scriptName = file =>
		path.basename( file ?? "Script", path.extname( file ?? "" ) )
			.replace( /[<>:"/\\|?*]/g, "" )
			.trim() || "Script";
	const takeLogFile = file => path.join( takeLogDir, `${ scriptName( file ) } ${ today() }.json` );
	let takeLog = null; // the current script's log, as last saved
	const obsLedger = createObsLedger();
	const sessionLogFiles = new Set();
	let takeLogQueue = Promise.resolve();
	let scriptChangeId = 0;
	let scriptChange = null;
	ipcMain.on( "scriptChangeReady", ( event, id, error ) => {
		if ( event.sender === win.webContents && scriptChange?.id === id ) scriptChange.done( error );
	} );
	async function flushRecordingBeforeScriptChange() {
		if ( !currentFilePath ) return true;
		if ( scriptChange ) return false;
		const id = ++scriptChangeId;
		const ready = new Promise( ( resolve ) => {
			const timer = setTimeout( () => scriptChange?.done( "The current recording did not finish saving; try opening the script again" ), 8000 );
			scriptChange = { id, done: ( error ) => {
				clearTimeout( timer );
				scriptChange = null;
				if ( error && !win.isDestroyed() ) win.webContents.send( "toast", error );
				resolve( !error );
			} };
		} );
		win.webContents.send( "prepareScriptChange", id );
		if ( !( await ready ) ) return false;
		await takeLogQueue;
		return true;
	}
	function recordObsHistory( state ) {
		if ( !obsLedger.observe( state ) ) return;
		takeLogQueue = takeLogQueue.then( async () => {
			for ( const file of sessionLogFiles ) {
				try {
					const saved = JSON.parse( await fs.readFile( file, "utf8" ) );
					const next = obsLedger.attach( saved );
					await fs.writeFile( file, JSON.stringify( next, null, 2 ) );
					if ( currentFilePath && file === takeLogFile( currentFilePath ) ) takeLog = next;
				} catch { /* A deleted session must not be recreated. */ }
			}
		} ).catch( error => logProblem( `OBS recording references: ${ error.message }` ) );
	}

	async function sendTakeLog( file ) {
		try {
			takeLog = JSON.parse( await fs.readFile( takeLogFile( file ), "utf-8" ) );
		} catch {
			takeLog = null;
		}
		win.webContents.send( "takeLog", takeLog );
	}

	function withHeader( data ) {
		return {
			app: `Sightline Prompter ${ app.getVersion() }`,
			script: path.basename( currentFilePath ?? "" ),
			date: today(),
			timesAre: "seconds from startedAt; startedAt and endedAt are wall-clock times (UTC)",
			...data
		};
	}

	ipcMain.on( "saveTakeLog", ( event, data ) => {
		if ( event.sender !== win.webContents ) return;
		if ( !currentFilePath || !data?.startedAt ) return;
		const file = takeLogFile( currentFilePath );
		const headed = withHeader( data );
		sessionLogFiles.add( file );
		takeLogQueue = takeLogQueue.then( async () => {
			const next = obsLedger.attach( headed );
			if ( currentFilePath && file === takeLogFile( currentFilePath ) ) takeLog = next;
			await fs.mkdir( takeLogDir, { recursive: true } );
			await fs.writeFile( file, JSON.stringify( next, null, 2 ) );
		} ).catch( error => logProblem( `Take log: ${ error.message }` ) );
	} );

	// Save the take log where you choose, as JSON and a CSV beside it.
	async function exportTakeLog() {
		const toast = text => win.webContents.send( "toast", text );
		if ( !takeLog?.takes?.length ) {
			toast( "No takes logged yet for this script today" );
			return;
		}
		const result = await dialog.showSaveDialog( win, {
			title: "Export take log",
			defaultPath: `${ scriptName( currentFilePath ) } take log ${ today() }.json`,
			filters: [ { name: "Take log (JSON, with a CSV beside it)", extensions: [ "json" ] } ]
		} );
		if ( result.canceled || !result.filePath ) return;
		const json = result.filePath.replace( /\.json$/i, "" ) + ".json";
		const csv = json.replace( /\.json$/i, ".csv" );
		try {
			await fs.writeFile( json, JSON.stringify( takeLog, null, 2 ) );
			await fs.writeFile( csv, takeLogCsv( takeLog ) );
			toast( `Take log saved: ${ path.basename( json ) } and .csv` );
		} catch ( err ) {
			console.log( "Take log export:", err.message );
			toast( "Couldn't save the take log" );
		}
	}

	// The edit pack: the take log, word timings, sentences, edit marks and
	// captions in one new folder, with the brief for editing agents as its
	// README (docs/EDIT-PACK.md).
	async function exportEditPack() {
		const toast = text => win.webContents.send( "toast", text );
		if ( !takeLog?.takes?.length ) {
			toast( "No takes logged yet for this script today" );
			return;
		}
		const result = await dialog.showOpenDialog( win, {
			title: "Choose where to save the edit pack",
			buttonLabel: "Save the edit pack here",
			properties: [ "openDirectory", "createDirectory" ]
		} );
		if ( result.canceled || !result.filePaths?.[0] ) return;
		const name = `${ scriptName( currentFilePath ) } edit pack ${ takeLog.date ?? today() }`;
		let folder = path.join( result.filePaths[0], name );
		for ( let n = 2; existsSync( folder ); n++ ) folder = path.join( result.filePaths[0], `${ name } (${ n })` );
		try {
			await fs.mkdir( folder, { recursive: true } );
			for ( const [ file, contents ] of Object.entries( editPack( await reviewedLog( takeLog, app.getPath( "userData" ) ), await editPackBrief() ) ) ) {
				await fs.writeFile( path.join( folder, file ), contents );
			}
			await copyScratchAudio( takeLog, folder );
			toast( `Edit pack saved: ${ path.basename( folder ) }` );
			shell.openPath( folder );
		} catch ( err ) {
			console.log( "Edit pack:", err.message );
			toast( "Couldn't save the edit pack" );
		}
	}

	// The heard log: everything voice scrolling heard, next to the script words
	// it was matched with, one line per chunk, per script per day, in the
	// heard-logs folder. Used to find words it keeps mishearing (roadmap 20).
	const heardLogDir = path.join( app.getPath( "userData" ), "heard-logs" );
	let heardQueue = Promise.resolve();
	ipcMain.on( "appendHeardLog", ( _event, entry ) => {
		if ( !currentFilePath || !entry || typeof entry.heard !== "string" ) return;
		const line = JSON.stringify( {
			t: new Date().toISOString(),
			heard: entry.heard.slice( 0, 500 ),
			final: !!entry.final,
			mode: entry.mode === "commands" ? "commands" : "voice",
			from: entry.from,
			to: entry.to,
			script: String( entry.script ?? "" ).slice( 0, 500 )
		} ) + "\n";
		const file = path.join( heardLogDir, `${ scriptName( currentFilePath ) } ${ today() }.jsonl` );
		heardQueue = heardQueue
			.then( () => fs.mkdir( heardLogDir, { recursive: true } ) )
			.then( () => fs.appendFile( file, line ) )
			.catch( err => console.log( "Heard log:", err.message ) );
	} );

	// Scratch audio for syncing: one file per run, in the scratch-audio folder
	// beside the take logs, named like the take log with the time.
	// WAV (16-bit mono PCM), written as the blocks arrive; the header's sizes
	// are brought up to date every few seconds and at the end.
	const scratchDir = path.join( takeLogDir, "..", "scratch-audio" );
	let scratch = null; // { handle, file, rate, bytes, queue, sinceHeader }
	const wavHeader = ( rate, bytes ) => {
		const h = Buffer.alloc( 44 );
		h.write( "RIFF", 0 );
		h.writeUInt32LE( 36 + bytes, 4 );
		h.write( "WAVEfmt ", 8 );
		h.writeUInt32LE( 16, 16 );
		h.writeUInt16LE( 1, 20 ); // PCM
		h.writeUInt16LE( 1, 22 ); // mono
		h.writeUInt32LE( rate, 24 );
		h.writeUInt32LE( rate * 2, 28 );
		h.writeUInt16LE( 2, 32 );
		h.writeUInt16LE( 16, 34 );
		h.write( "data", 36 );
		h.writeUInt32LE( bytes, 40 );
		return h;
	};
	ipcMain.handle( "scratchAudioStart", async ( _event, { sampleRate = 16000 } = {} ) => {
		if ( scratch || !currentFilePath ) return null;
		const time = new Date().toTimeString().slice( 0, 8 ).replace( /:/g, "" );
		const file = `${ scriptName( currentFilePath ) } ${ today() } ${ time }.wav`;
		await fs.mkdir( scratchDir, { recursive: true } );
		const handle = await fs.open( path.join( scratchDir, file ), "w" );
		await handle.write( wavHeader( sampleRate, 0 ), 0, 44, 0 );
		scratch = { handle, file, rate: sampleRate, bytes: 0, queue: Promise.resolve(), sinceHeader: 0 };
		return file;
	} );
	ipcMain.on( "scratchAudioData", ( _event, data ) => {
		const s = scratch;
		if ( !s || !( data instanceof ArrayBuffer || ArrayBuffer.isView( data ) ) ) return;
		const chunk = Buffer.from( data instanceof ArrayBuffer ? data : data.buffer );
		s.queue = s.queue.then( async () => {
			await s.handle.write( chunk, 0, chunk.length, 44 + s.bytes );
			s.bytes += chunk.length;
			s.sinceHeader += chunk.length;
			if ( s.sinceHeader >= s.rate * 2 * 5 ) {
				s.sinceHeader = 0;
				await s.handle.write( wavHeader( s.rate, s.bytes ), 0, 44, 0 );
			}
		} ).catch( err => console.log( "Scratch audio:", err.message ) );
	} );
	ipcMain.handle( "scratchAudioStop", async ( _event, { keep = true } = {} ) => {
		const s = scratch;
		scratch = null;
		if ( !s ) return null;
		await s.queue;
		await s.handle.write( wavHeader( s.rate, s.bytes ), 0, 44, 0 );
		await s.handle.close();
		if ( !keep || !s.bytes ) {
			await fs.rm( path.join( scratchDir, s.file ), { force: true } );
			return null;
		}
		return { file: s.file, samples: s.bytes / 2 };
	} );
	// Copy a log's scratch audio into an edit pack folder.
	async function copyScratchAudio( log, folder ) {
		const files = ( log?.audio ?? [] ).map( a => a.file ).filter( f => typeof f === "string" && !/[\\/]/.test( f ) );
		if ( !files.length ) return;
		await fs.mkdir( path.join( folder, "scratch-audio" ), { recursive: true } );
		for ( const file of files ) {
			await fs.copyFile( path.join( scratchDir, file ), path.join( folder, "scratch-audio", file ) ).catch( () => {} );
		}
	}

	// Settings > Voice > Your words > Suggest: what every heard log says it
	// misheard more than once, most often first.
	ipcMain.handle( "heardSuggestions", async () => {
		let files;
		try {
			files = ( await fs.readdir( heardLogDir ) ).filter( f => f.endsWith( ".jsonl" ) );
		} catch {
			return { logs: 0, suggestions: [] };
		}
		const lines = [];
		for ( const file of files ) {
			lines.push( ...( await fs.readFile( path.join( heardLogDir, file ), "utf-8" ) ).split( "\n" ) );
		}
		const report = heardReport( lines );
		const suggestions = report.misheard
			.filter( m => m.count >= 2 )
			.map( ( { pair, count } ) => {
				const [ heard, word ] = pair.split( " → " );
				return { heard, word, count };
			} )
			// Half a word ("set" for "setting") is the engine catching up, not a mishearing.
			.filter( ( { heard, word } ) => !word.startsWith( heard ) && !heard.startsWith( word ) )
			.slice( 0, 20 );
		return { logs: files.length, words: report.words, suggestions };
	} );

	ipcMain.on( "exportTakeLog", () => exportTakeLog() );
	ipcMain.on( "exportEditPack", () => exportEditPack() );

	// Start afresh: today's log is kept under a new name with the time.
	async function newTakeLog() {
		if ( !currentFilePath ) return;
		const file = takeLogFile( currentFilePath );
		const stamp = new Date().toTimeString().slice( 0, 5 ).replace( ":", "" );
		try {
			await fs.rename( file, file.replace( /\.json$/, ` ${ stamp }.json` ) );
		} catch {
			// nothing logged yet
		}
		takeLog = null;
		win.webContents.send( "takeLog", null );
		win.webContents.send( "toast", "New take log started. Take numbers start again at 1" );
	}

	// --- Recordings (File > Recordings): every take log, see recordings.js ---
	const recordingName = r => r.title ?? r.id;

	async function exportRecording( id, asZip ) {
		const files = await recordingPack( takeLogDir, id, await editPackBrief() );
		for ( const a of await recordingAudio( takeLogDir, id ) ) files[`scratch-audio/${ a.file }`] = await fs.readFile( a.path );
		const name = `${ ( await readRecording( takeLogDir, id ) ).title ?? id } edit pack`.replace( /[<>:"/\\|?*]/g, "" );
		if ( asZip ) {
			const result = await dialog.showSaveDialog( win, {
				title: "Export the edit pack as a zip",
				defaultPath: `${ name }.zip`,
				filters: [ { name: "Zip", extensions: [ "zip" ] } ]
			} );
			if ( result.canceled || !result.filePath ) return null;
			await fs.writeFile( result.filePath, zipFiles( files ) );
			shell.showItemInFolder( result.filePath );
			return path.basename( result.filePath );
		}
		const result = await dialog.showOpenDialog( win, {
			title: "Choose where to save the edit pack",
			buttonLabel: "Save the edit pack here",
			properties: [ "openDirectory", "createDirectory" ]
		} );
		if ( result.canceled || !result.filePaths?.[0] ) return null;
		let folder = path.join( result.filePaths[0], name );
		for ( let n = 2; existsSync( folder ); n++ ) folder = path.join( result.filePaths[0], `${ name } (${ n })` );
		await fs.mkdir( folder, { recursive: true } );
		for ( const [ file, contents ] of Object.entries( files ) ) {
			await fs.writeFile( path.join( folder, file ), contents );
		}
		shell.openPath( folder );
		return path.basename( folder );
	}

	// The id of the log being written now, if a script is open.
	const currentLogId = () => ( currentFilePath ? path.basename( takeLogFile( currentFilePath ), ".json" ) : null );

	ipcMain.handle( "recordings", async ( _event, action, args = {} ) => {
		switch ( action ) {
			case "list":
				return { list: await listRecordings( takeLogDir ), current: currentLogId() };
			case "read": {
				return readRecording( takeLogDir, args.id );
			}
			case "update":
				return updateRecording( takeLogDir, args.id, args.changes ?? {} );
			case "delete": {
				const r = await readRecording( takeLogDir, args.id );
				const { response } = await dialog.showMessageBox( win, {
					type: "warning",
					buttons: [ "Delete", "Cancel" ],
					defaultId: 1,
					cancelId: 1,
					message: `Delete "${ recordingName( r ) }"?`,
					detail: `Its take log (${ r.takes } take${ r.takes === 1 ? "" : "s" }) and any scratch audio go to the Recycle Bin, so you can get them back from there. Your own video and audio recordings aren't touched.`
				} );
				if ( response !== 0 ) return { ok: false };
				const current = currentLogId() === args.id;
				await deleteRecording( takeLogDir, args.id, file => shell.trashItem( file ) );
				if ( current ) {
					takeLog = null;
					win.webContents.send( "takeLog", null );
				}
				return { ok: true };
			}
			case "export":
				return { saved: await exportRecording( args.id, !!args.zip ) };
			case "review":
				await readRecording( takeLogDir, args.id );
				await recordingReview.open( path.join( takeLogDir, args.id + ".json" ) );
				return { ok: true };
			case "review-current":
				await recordingReview.open( currentFilePath ? takeLogFile( currentFilePath ) : null );
				return { ok: true };
			case "newLog":
				await newTakeLog();
				return { ok: true };
			case "folder":
				await fs.mkdir( takeLogDir, { recursive: true } );
				shell.openPath( takeLogDir );
				return { ok: true };
			default:
				throw new Error( "Unknown action" );
		}
	} );

	async function showEmptySlot( note = "" ) {
		if ( !( await flushRecordingBeforeScriptChange() ) ) return false;
		if ( watcher ) {
			await watcher.close();
			watcher = null;
		}
		currentFilePath = null;
		takeLog = null;
		sendScriptContent( win, emptySlotHtml( activeSlot ) + note );
		win.webContents.send( "takeLog", null );
		return true;
	}

	async function switchSlot( index, position ) {
		if ( !Number.isInteger( index ) || index < 0 || index >= SLOT_COUNT ) return;
		if ( index === activeSlot ) return;
		if ( !( await confirmLeave( "Save your changes before switching scripts?" ) ) ) {
			return;
		}
		if ( slots[activeSlot] && position ) {
			slots[activeSlot] = { ...slots[activeSlot], ...position };
		}
		const previousSlot = activeSlot;
		activeSlot = index;
		const slot = slots[index];
		if ( slot?.path ) {
			const md = await openScriptFile( slot.path, {
				scrollY: slot.scrollY ?? 0,
				section: slot.section ?? 0
			} );
			if ( md === undefined ) {
				activeSlot = previousSlot;
				return;
			}
			if ( !md ) {
				slots[index] = null;
				await showEmptySlot(
					`<p>(${ path.basename( slot.path ) } could not be opened, so the slot was cleared.)</p>`
				);
			}
		} else {
			if ( !( await showEmptySlot() ) ) {
				activeSlot = previousSlot;
				return;
			}
		}
		sendSlots();
		refreshMenus();
		await saveState( win );
	}

	const clearSlot = createSlotClearAction( {
		current: () => ( { index: activeSlot, slot: slots[activeSlot], name: slots[activeSlot] ? path.basename( slots[activeSlot].path ) : "" } ),
		ask: options => dialog.showMessageBox( win, options ),
		leave: () => confirmLeave( "Save your changes before clearing this slot?" ),
		clear: async ( { index, slot } ) => {
			slots[index] = null;
			if ( !( await showEmptySlot() ) ) {
				slots[index] = slot;
				return;
			}
			sendSlots();
			refreshMenus();
			await saveState( win );
		}
	} );

	async function showOpenScriptDialog() {
		const results = await dialog.showOpenDialog( win, {
			properties: [ "openFile" ],
			filters: [
				{
					name: "Scripts (Markdown, text, rich text, Word, HTML)",
					extensions: SCRIPT_EXTENSIONS
				},
				{ name: "All Files", extensions: [ "*" ] }
			]
		} );
		if ( !results.canceled ) {
			await openScriptFile( results.filePaths[0] );
		}
	}

	refreshMenus = () =>
		buildMenus( win, {
			openScriptFile,
			showOpenScriptDialog,
			recentFiles,
			clearRecentFiles: () => {
				recentFiles = [];
				refreshMenus();
				sendSlots();
			},
			settings,
			updateSettings,
			slots,
			activeSlot,
			samples: SAMPLE_SCRIPTS,
			openSample: name => openSampleRef?.( name ),
			openGoogleDoc: () => win.webContents.send( "showGoogleDocDialog" ),
			copyAiPrompt: () => copyAiPrompt( win ),
			exportEditPack: () => exportEditPack(),
			showRecordings: () => win.webContents.send( "showRecordings" ),
			showRecordingReview: () => recordingReview.open( currentFilePath ? takeLogFile( currentFilePath ) : null ),
			reloadGoogleDoc: () => refreshGoogleDoc( currentFilePath, true ),
			openGuide: page => guide.open( page ),
			toggleHeadGuide: () => framingGuide?.toggle(),
			toggleHeadGuideFullscreen: () => framingGuide?.toggleFullscreen(),
			isMaximized: windowMode === "maximized",
			displays: displayList()
		} );
	refreshMenus();
	applyWindowSettings( win, false );
	if ( settings.prompterDisplay != null ) placeOnDisplay();
	else keepInView( true );

	return {
		win,
		openScriptFile,
		showOpenScriptDialog,
		switchSlot,
		clearSlot,
		windowControl,
		updateSettings,
		flushRecordingBeforeScriptChange,
		controllerReview: {
			available: () => !!takeLog?.takes?.length,
			open: () => recordingReview.open( currentFilePath ? takeLogFile( currentFilePath ) : null ),
			export: async () => {
				if ( !( await reviewedLog( takeLog, app.getPath( "userData" ) ) ).postRecord ) throw new Error( "Analyse this recording in Recording review before exporting a reviewed pack" );
				exportEditPack().catch( error => win.webContents.send( "toast", error.message ) );
				return { pending: true }; // The user chooses the folder in the app.
			}
		},
		sendSettings,
		sendSlots
	};
};

// One Sightline at a time: starting it again brings the open one to the front.
// (The lock belongs to the settings folder, so a copy run with its own
// --user-data-dir, as the screenshot and test scripts do, still starts.)
const firstInstance = app.requestSingleInstanceLock();
let mainWindow = null;
if ( !firstInstance ) {
	app.quit();
} else {
	app.on( "second-instance", () => {
		if ( !mainWindow || mainWindow.isDestroyed() ) return;
		if ( mainWindow.isMinimized() ) mainWindow.restore();
		mainWindow.show();
		mainWindow.focus();
	} );
}

app.whenReady().then( async () => {
	// What this computer looks like, for reading the log afterwards.
	try {
		const displays = screen.getAllDisplays().map( d => `${ d.size.width }x${ d.size.height }@${ d.scaleFactor } at ${ d.bounds.x },${ d.bounds.y }` ).join( "; " );
		logProblem( `Started ${ app.getVersion() }, Electron ${ process.versions.electron }, ${ process.platform } ${ process.getSystemVersion() }; displays: ${ displays }` );
		const gpu = app.getGPUFeatureStatus();
		logProblem( `GPU: compositing ${ gpu.gpu_compositing }, rasterization ${ gpu.rasterization }, webgl ${ gpu.webgl }` );
	} catch ( err ) {
		logProblem( `Start-up details failed: ${ err.message }` );
	}
	if ( !firstInstance ) return;
	const firstLaunch = !existsSync( path.join( app.getPath( "userData" ), "app-state.json" ) );
	const state = await stateManager.readAppState();
	state.showGettingStarted = firstLaunch || state.showGettingStarted === true;
	obsCredentials = createObsCredentials( app.getPath( "userData" ), safeStorage );
	currentFontSize = state.fontSize || defaultConfig.fontSize;
	currentOpacity = state.opacity ?? defaultConfig.opacity;
	currentMirrored = state.mirrored || "off";
	recentFiles = state.recentFiles || [];
	currentDeepgramApiKey = state.deepgramApiKey || null;
	currentAutoScrollSpeed
		= state.autoScrollSpeed ?? defaultConfig.autoScrollSpeed;
	currentAudioDeviceId = state.audioDeviceId || null;
	remoteToken = state.remoteToken || newToken();
	mcpToken = newToken();
	streamDeckToken = state.streamDeckToken || newToken();
	phoneKey = state.phoneKey || newPhoneKey();
	settings = { ...defaultSettings, ...upgradeInterfaceSettings( upgradeReadingAppearance( state.settings ?? defaultSettings ) ) };
	if ( settings.supportReminderVersion !== app.getVersion() ) { settings.hideSupportReminder = false; settings.supportReminderVersion = app.getVersion(); }
	// Existing profiles used one spacing value for every kind of text.
	for ( const key of [ "headingLineHeight", "directionLineHeight" ] ) {
		if ( !Object.hasOwn( state.settings ?? {}, key ) ) {
			settings[key] = settings.lineHeight * ( settings.scriptFont === "opendyslexic" ? 1.1 : 1 );
		}
	}
	if ( settings.obsEnabled ) obsPassword = await obsCredentials.read();
	normalBounds = state.normalBounds ?? null;
	slots = Array.from( { length: SLOT_COUNT }, ( _, i ) =>
		state.slots?.[i]?.path ? state.slots[i] : null
	);
	activeSlot = Number.isInteger( state.activeSlot )
		? Math.min( SLOT_COUNT - 1, Math.max( 0, state.activeSlot ) )
		: 0;
	// Before slots existed, the most recent file was reopened: keep that.
	if ( !slots.some( Boolean ) && recentFiles.length > 0 ) {
		slots[0] = { path: recentFiles[0], scrollY: 0, section: 0 };
		activeSlot = 0;
	}
	cuePhrases = await readCuePhrases( settings.cuesFile );

	ipcMain.on( "fontSize", ( _event, size ) => {
		currentFontSize = size;
	} );

	ipcMain.on( "opacity", ( _event, value ) => {
		currentOpacity = value;
	} );

	ipcMain.on( "mirrored", ( _event, value ) => {
		currentMirrored = value;
		controlPad?.refreshMirror();
	} );

	ipcMain.on( "autoScrollSpeed", ( _event, value ) => {
		if ( Number.isFinite( value ) ) {
			currentAutoScrollSpeed = value;
		}
	} );

	const {
		win,
		openScriptFile,
		showOpenScriptDialog,
		switchSlot,
		clearSlot,
		windowControl,
		updateSettings,
		flushRecordingBeforeScriptChange,
		sendSettings,
		sendSlots,
		controllerReview
	} = createWindow( state );
	mainWindow = win;

	ipcMain.on( "resizeWindow", ( _event, width, height ) => {
		win.setSize( width, height, false );
	} );

	// Control bar IPC
	ipcMain.on( "windowControl", ( _event, action ) => windowControl( action ) );
	ipcMain.on( "switchSlot", ( _event, index, position ) =>
		switchSlot( index, position )
	);
	ipcMain.on( "clearSlot", () => clearSlot() );
	// Where the reader is in the active slot, so it reopens there.
	ipcMain.on( "slotPosition", ( _event, position ) => {
		if ( slots[activeSlot] && position && Number.isFinite( position.scrollY ) ) {
			slots[activeSlot] = {
				...slots[activeSlot],
				scrollY: position.scrollY,
				section: Number.isInteger( position.section ) ? position.section : 0
			};
		}
	} );
	ipcMain.on( "openFileDialog", () => showOpenScriptDialog() );
	ipcMain.on( "openRecent", ( _event, filePath ) => {
		if ( recentFiles.includes( filePath ) ) openScriptFile( filePath );
	} );

	// Settings files (JSON or XML). The Deepgram key and microphone stay on this computer.
	const SETTINGS_FILTERS = [
		{ name: "JSON", extensions: [ "json" ] },
		{ name: "XML", extensions: [ "xml" ] }
	];

	// Applies settings from a file or the remote API (never the protected ones).
	async function applySettingValues( values ) {
		const known = settingsValues( values, defaultSettings, PROTECTED_SETTINGS );
		const extra = pickKnown( values, {
			fontSize: 3,
			opacity: 1,
			mirrored: "off",
			voiceResponsiveness: 1
		} );
		if ( "fontSize" in extra ) {
			currentFontSize = extra.fontSize;
			win.webContents.send( "fontSize", currentFontSize );
		}
		if ( "opacity" in extra ) {
			currentOpacity = extra.opacity;
			win.webContents.send( "opacity", currentOpacity );
		}
		if ( "mirrored" in extra ) {
			currentMirrored = extra.mirrored;
			win.webContents.send( "mirrored", currentMirrored );
			controlPad?.refreshMirror();
		}
		if ( "voiceResponsiveness" in extra ) {
			currentAutoScrollSpeed = extra.voiceResponsiveness;
			win.webContents.send( "autoScrollSpeed", currentAutoScrollSpeed );
		}
		await updateSettings( known );
		return { applied: [ ...Object.keys( extra ), ...Object.keys( known ) ] };
	}

	// --- Remote control (AI assistants, scripts): see remote.js ---

	const REMOTE_FILE = path.join( app.getPath( "userData" ), "remote-control.json" );
	const MCP_FILE = path.join( app.getPath( "userData" ), "mcp-control.json" );
	// Shown in the UI: a portable form of the path, without the user's name.
	const APP_DATA_LABEL = { win32: "%APPDATA%", darwin: "~/Library/Application Support" }[process.platform] ?? "~/.config";
	const REMOTE_FILE_LABEL = REMOTE_FILE.replace( app.getPath( "appData" ), APP_DATA_LABEL );
	const REMOTE_COMMANDS = [
		"hud-cues",
		...Object.keys( PREPARATION_COMMANDS ), "again", "mode-notes", "mode-voice", "mode-scroll", "mode-cycle", "review-recording", "export-reviewed-pack",
		"obs-on", "obs-off", "obs-pause", "obs-resume",
		"obs-record",
		"obs-finish",
		"play",
		"pause",
		"toggle",
		"restart",
		"next-section",
		"previous-section",
		"faster",
		"slower",
		"reset-speed",
		"set-wpm",
		"go-to-section",
		"marker",
		"keeper",
		"scrap",
		"back-to-marker",
		"help",
		// For buttons (the Stream Deck plugin): toggles and steps.
		"on-air",
		"mirror",
		"mirror-h",
		"mirror-v",
		"bigger",
		"smaller",
		"layout",
		"reading",
		"recording",
		"eye-line",
		"click-through",
		"clean-view",
		"always-on-top",
		"scroll", // value: lines, + down or - up
		"backing", // value: steps of 5%, + or -
		"sound-check", // the sound-check meter on or off
		"scroll-mode", // steady or voice scrolling
		"pad", // the floating control pad open or closed
		"control", // the control window open or closed
		"head-guide", // show/unlock or hide the framing overlay
		"head-guide-fullscreen", // fullscreen framing overlay / restore
		"head-guide-adjust", // bounded relative shape adjustment, not window geometry
		"head-guide-control", // adjustments, eye lock, ideal visibility or restore actual
		"listening-toggle", // session listening off/on; does not change saved preference
		"listening-restart",
		"session-check"
	];

	const streamDeckPeer = createStreamDeckPeer( { onChange: () => {
		if ( !win.isDestroyed() ) win.webContents.send( "remoteInfo", remoteInfo() );
		publishRemoteState();
	} } );
	// The prompter's state, for GET /status and the GET /events stream.
	const remoteStatus = () => ( {
		appVersion: app.getVersion(),
		scriptLoaded: !!currentFilePath,
		streamDeckApi: streamDeckContract(),
		file: currentFilePath,
		slot: activeSlot + 1,
		slots: slots.map( ( s, i ) => ( { slot: i + 1, file: s?.path ?? null } ) ),
		scrollMode: settings.scrollMode,
		steadyWpm: settings.steadyWpm,
		fontSize: currentFontSize,
		opacity: currentOpacity,
		mirrored: currentMirrored,
		eyeLine: settings.eyeLine,
		clickThrough: !!settings.clickThrough,
		alwaysOnTop: !!settings.alwaysOnTop,
		showPad: !!settings.showPad,
		showControl: !!settings.showControl,
		showHeadGuide: !!settings.showHeadGuide,
		headGuideLocked: framingGuide?.isLocked() ?? false,
		headGuideFullscreen: !!settings.headGuideFullscreen,
		headGuideChromeless: !!settings.headGuideChromeless,
		headGuide: framingGuide?.status() ?? null,
		windowMode,
		padLayout: normalisePadLayout( settings.padLayout ),
		captureOverride: captureOverride(),
		...rendererStatus,
		preparation: preRecord?.status() ?? {},
		recordingReview: { available: controllerReview.available() },
		commands: REMOTE_COMMANDS
	} );
	const remoteListeners = new Set();
	const controlObservers = new Set();
	let lastPublished = "";
	// Tell every listener when something they can show has changed.
	function publishRemoteState() {
		for ( const observe of controlObservers ) observe();
		if ( !remoteListeners.size ) return;
		const state = remoteStatus();
		const text = JSON.stringify( state );
		if ( text === lastPublished ) return;
		lastPublished = text;
		for ( const send of remoteListeners ) send( state );
	}
	const remoteEvents = {
		subscribe( send ) {
			remoteListeners.add( send );
			send( remoteStatus() );
			return () => remoteListeners.delete( send );
		}
	};

	function slotNumber( value ) {
		if ( value == null ) return null;
		const n = Number( value );
		if ( !Number.isInteger( n ) || n < 1 || n > SLOT_COUNT ) {
			throw new Error( `slot must be 1 to ${ SLOT_COUNT }` );
		}
		return n - 1;
	}

	async function remoteOpen( filePath, slot ) {
		const ext = path.extname( filePath ).slice( 1 ).toLowerCase();
		if ( !SCRIPT_EXTENSIONS.includes( ext ) ) {
			throw new Error( `Scripts must be ${ SCRIPT_EXTENSIONS.join( ", " ) }` );
		}
		await fs.access( filePath );
		if ( slot != null && slot !== activeSlot ) {
			win.webContents.send( "menuSwitchSlot", slot );
			// Wait for the swap (it saves the current slot's place first).
			for ( let i = 0; i < 40 && activeSlot !== slot; i++ ) {
				await new Promise( r => setTimeout( r, 50 ) );
			}
		}
		const md = await openScriptFile( filePath );
		if ( !md ) throw new Error( "Not opened: the script couldn't be read, or there are unsaved edits" );
		return { ok: true, slot: activeSlot + 1, file: filePath };
	}

	const remoteRoutes = {
		"GET /status": remoteStatus,
		"POST /stream-deck/hello": ( body ) => {
			if ( !settings.streamDeck ) throw Object.assign( new Error( "Stream Deck control is disabled" ), { status: 403 } );
			return {
				ok: true,
				appVersion: app.getVersion(),
				streamDeckApi: streamDeckContract(),
				compatibility: streamDeckPeer.hello( body )
			};
		},
		"POST /open": ( { path: filePath, slot } ) => {
			if ( typeof filePath !== "string" || !path.isAbsolute( filePath ) ) {
				throw new Error( "path must be an absolute file path" );
			}
			return remoteOpen( filePath, slotNumber( slot ) );
		},
		// Write a script sent as text into the scripts folder, then open it.
		"POST /load-text": async ( { text, name = "script", format = "md", slot }, { mcp = false } = {} ) => {
			if ( typeof text !== "string" || !text.trim() ) throw new Error( "text is required" );
			const ext = format === "txt" ? "txt" : "md";
			const safe = String( name ).replace( /[^\w .-]+/g, "_" ).replace( /^[. ]+/, "" ).slice( 0, 80 ) || "script";
			const dir = path.join( app.getPath( "userData" ), "scripts" );
			await fs.mkdir( dir, { recursive: true } );
			const filePath = path.join( dir, `${ safe }.${ ext }` );
			await fs.writeFile( filePath, text, { encoding: "utf-8", flag: mcp ? "wx" : "w" } );
			return remoteOpen( filePath, slotNumber( slot ) );
		},
		"POST /command": async ( { action, value } ) => {
			if ( !REMOTE_COMMANDS.includes( action ) ) {
				throw new Error( `action must be one of: ${ REMOTE_COMMANDS.join( ", " ) }` );
			}
			await runControllerCommand( action, value );
			return { ok: true, action };
		},
		"POST /slot": ( { slot } ) => {
			const index = slotNumber( slot );
			if ( index == null ) throw new Error( "slot is required" );
			win.webContents.send( "menuSwitchSlot", index );
			return { ok: true, slot: index + 1 };
		},
		"POST /settings": values => applySettingValues( values ?? {} ),
		// The recordings library: see recordings.js and docs/EDIT-PACK.md.
		"GET /recordings": async () => ( { recordings: await listRecordings( takeLogFolder() ) } ),
		"GET /recording": async ( { id } ) => {
			return readRecording( takeLogFolder(), id );
		},
		"GET /recording/pack": async ( { id } ) => ( {
			id,
			files: await recordingPack( takeLogFolder(), id, await editPackBrief() ),
			// Scratch audio stays a file: where it is, and its place on the clock.
			audio: await recordingAudio( takeLogFolder(), id )
		} ),
		"POST /recording/update": ( { id, title, note, processed } ) => {
			const changes = {};
			if ( title !== undefined ) changes.title = title;
			if ( note !== undefined ) changes.note = note;
			if ( processed !== undefined ) changes.processed = processed;
			return updateRecording( takeLogFolder(), id, changes );
		},
		"POST /recording/delete": async ( { id } ) => {
			if ( !settings.remoteDeleteRecordings ) {
				throw Object.assign( new Error( "Deleting recordings isn't allowed. In the app: Settings > Connections > MCP, AI, and API > tick \"Let it delete recordings\"" ), { status: 403 } );
			}
			const result = await deleteRecording( takeLogFolder(), id, file => shell.trashItem( file ) );
			win.webContents.send( "recordingsChanged", id );
			return result;
		},
		"POST /window": async ( { action } ) => {
			if ( ![ "minimize", "maximize", "fullscreen" ].includes( action ) ) {
				throw new Error( "action must be minimize, maximize or fullscreen" );
			}
			await windowControl( action );
			return { ok: true, windowMode };
		}
	};

	// The Stream Deck plugin's key: the state, the live stream, the commands
	// and the slots, nothing else (no scripts, settings or recordings).
	const STREAM_DECK_FILE = path.join( app.getPath( "userData" ), "stream-deck.json" );
	const streamDeckDiscovery = createStreamDeckDiscovery( { localFile: STREAM_DECK_FILE, standardFile: path.join( app.getPath( "appData" ), "Sightline Prompter", "stream-deck.json" ), claimCustom: process.argv.includes( "--pair-stream-deck-preview" ) } );
	win.on( "closed", () => streamDeckDiscovery.release() );
	const BUTTON_ROUTES = new Set( [ "GET /status", "POST /command", "POST /slot", "POST /stream-deck/hello" ] );
	// Close the server now: open event streams (the Stream Deck) would otherwise keep it waiting.
	const closeServer = server => new Promise( ( r ) => {
		server.close( r );
		server.closeAllConnections();
	} );

	function remoteInfo() {
		return {
			enabled: !!settings.remoteControl,
			streamDeck: !!settings.streamDeck,
			appVersion: app.getVersion(),
			streamDeckPeer: streamDeckPeer.status(),
			running: !!remoteServer,
			url: `http://127.0.0.1:${ settings.remotePort }`,
			token: remoteToken,
			file: REMOTE_FILE_LABEL,
			error: remoteError
		};
	}

	async function syncRemoteServer() {
		if ( !settings.streamDeck ) streamDeckDiscovery.release();
		if ( !settings.streamDeck ) streamDeckPeer.clear();
		const on = settings.remoteControl || settings.streamDeck;
		const wanted = on ? settings.remotePort : null;
		// Restart when the port or which keys work changes.
		const keys = `${ wanted }|${ !!settings.remoteControl }|${ !!settings.streamDeck }|${ !!settings.mcpEnabled }|${ !!settings.mcpScripts }|${ !!settings.mcpControls }|${ !!settings.mcpRecording }`;
		if ( remoteServer && remoteServer.teleprompterKeys === keys ) return;
		if ( remoteServer ) {
			await closeServer( remoteServer );
			remoteServer = null;
		}
		remoteError = null;
		if ( !settings.mcpEnabled || !settings.remoteControl ) mcpToken = newToken();
		if ( wanted ) {
			remoteServer = startRemoteServer( {
				port: wanted,
				token: settings.remoteControl ? remoteToken : null,
				mcpToken: settings.remoteControl && settings.mcpEnabled ? mcpToken : null,
				allowMcp: ( method, route, body ) => allowMcpRequest( settings, method, route, body ),
				buttonToken: settings.streamDeck ? streamDeckToken : null,
				buttonRoutes: BUTTON_ROUTES,
				routes: remoteRoutes,
				events: remoteEvents,
				onError: ( err ) => {
					remoteError = err.code === "EADDRINUSE" ? `Port ${ wanted } is already in use` : err.message;
					remoteServer = null;
					win.webContents.send( "remoteInfo", remoteInfo() );
				}
			} );
			remoteServer.teleprompterKeys = keys;
			await new Promise( ( resolve ) => {
				if ( remoteServer.listening ) return resolve();
				remoteServer.once( "listening", resolve );
				remoteServer.once( "error", resolve );
			} );
		}
		// Lets a local assistant, or the Stream Deck plugin, find the address and its key.
		const url = remoteInfo().url;
		if ( wanted && settings.remoteControl ) await fs.writeFile( REMOTE_FILE, JSON.stringify( { url, token: remoteToken }, null, 2 ) );
		else await fs.rm( REMOTE_FILE, { force: true } );
		if ( wanted && settings.remoteControl && settings.mcpEnabled && remoteServer?.listening ) await fs.writeFile( MCP_FILE, JSON.stringify( { url, token: mcpToken, appVersion: app.getVersion(), permissions: { scripts: settings.mcpScripts === true, controls: settings.mcpControls === true, recording: settings.mcpRecording === true } }, null, 2 ), { mode: 0o600 } );
		else await fs.rm( MCP_FILE, { force: true } );
		if ( wanted && settings.streamDeck && remoteServer?.listening ) {
			const descriptor = { url, token: streamDeckToken, appVersion: app.getVersion(), streamDeckApi: streamDeckContract() };
			await fs.writeFile( STREAM_DECK_FILE, JSON.stringify( descriptor, null, 2 ) );
			streamDeckDiscovery.publish( descriptor );
		} else {
			streamDeckDiscovery.release();
			await fs.rm( STREAM_DECK_FILE, { force: true } );
		}
		win.webContents.send( "remoteInfo", remoteInfo() );
	}

	async function runControllerCommand( action, value ) {
		if ( action === "again" || action.startsWith( "mode-" ) || [ "clean-view", "click-through", "always-on-top" ].includes( action ) ) {
			const view = controlView( action, remoteStatus() );
			if ( !view || view.disabled || view.hidden ) throw new Error( view?.reason || "This control is unavailable" );
			if ( [ "clean-view", "click-through", "always-on-top" ].includes( action ) && value !== undefined && ![ "on", "off" ].includes( value ) ) throw new Error( "Display value must be on or off; omit it to toggle" );
		}
		if ( Object.hasOwn( PREPARATION_COMMANDS, action ) ) {
			const reason = preparationBlockReason( action, remoteStatus() );
			if ( reason ) throw new Error( reason );
			return preRecord.command( action );
		}
		if ( action === "review-recording" || action === "export-reviewed-pack" ) {
			if ( rendererStatus.scrolling || [ "recording", "paused" ].includes( obs.state().recording ) ) throw new Error( "Finish recording before opening review" );
			if ( !controllerReview.available() ) throw new Error( "No takes logged for the current script today" );
			return action === "review-recording" ? controllerReview.open() : controllerReview.export();
		}
		if ( action === "head-guide-adjust" ) return framingGuide.adjust( value );
		if ( action === "head-guide-control" ) return framingGuide.control( value );
		win.webContents.send( "remoteCommand", action, value );
	}
	function runPadCommand( id, value ) {
		const request = controlAction( id, value );
		const view = controlView( id, remoteStatus() );
		if ( !request || !view || view.disabled || view.hidden ) throw new Error( view?.reason || "This control is unavailable" );
		if ( request.slot ) win.webContents.send( "menuSwitchSlot", request.slot - 1 );
		else return runControllerCommand( request.action, request.value );
	}
	ipcMain.handle( "controllerCommand", ( event, id ) => {
		if ( event.sender !== win.webContents ) throw new Error( "Prompter window required" );
		// Mapped buttons use this path only for workflow and guide operations.
		if ( !Object.hasOwn( PREPARATION_COMMANDS, id ) && ![ "review-recording", "export-reviewed-pack", "guide-adjustments", "guide-eyes-lock", "guide-ideal-visible", "guide-match-ideal" ].includes( id ) ) throw new Error( "Unsupported mapped workflow" );
		return runPadCommand( id );
	} );
	win.once( "closed", () => ipcMain.removeHandler( "controllerCommand" ) );
	controlPad = createPad( {
		dir: __dirname,
		prompter: win,
		getMirror: () => currentMirrored,
		getSettings: () => settings,
		getStatus: remoteStatus,
		onCommand: runPadCommand,
		saveSettings: partial => updateSettings( partial )
	} );
	controlPad.apply();
	controlObservers.add( controlPad.observeControls );
	framingGuide = createHeadGuide( {
		dir: __dirname, prompter: win, getSettings: () => settings,
		restackUtilities: () => utilityWindows?.restack(),
		onFramingAction: ( name, value ) => preRecord?.guideAction( name, value ),
		saveSettings: partial => updateSettings( partial ),
		saveBounds: ( bounds ) => {
			settings.headGuideBounds = bounds;
			settings.headGuidePlacements = { ...settings.headGuidePlacements, [settings.headGuidePlacement ?? "centre"]: bounds };
			if ( !win.isDestroyed() ) saveState( win );
		},
		onChange: () => publishRemoteState(),
		restoreStack: () => win.setAlwaysOnTop( windowMode === "fullscreen" || settings.eyeLine || settings.alwaysOnTop, windowMode === "fullscreen" ? "screen-saver" : "floating" )
	} );
	framingGuide.apply();
	win.on( "closed", () => framingGuide.dispose() );
	preRecord = createPreRecord( { dir: __dirname, prompter: win, dialogParent: () => utilityWindows.dialogParent(), getSettings: () => settings, saveSettings: partial => updateSettings( partial ), guide: framingGuide, obs, onStatus: () => publishRemoteState(), probeObs: async () => obs.state().connection === "connected" || ( await externalComponents.status() ).obs.installed, busy: () => rendererStatus.scrolling === true || [ "recording", "paused" ].includes( obs.state().recording ) } );
	win.on( "closed", () => preRecord.dispose() );
	if ( process.argv.includes( "--prepare-recording" ) ) win.webContents.once( "did-finish-load", () => preRecord.open() );
	const speech = createSpeech( { dir: __dirname, win, busy: () => !!rendererStatus.scrolling || [ "recording", "paused" ].includes( obs.state().recording ) } );
	const kitFolder = path.join( app.getPath( "userData" ), "ai-kit" );
	const kit = createAgentKit( { source: app.getAppPath(), folder: kitFolder, version: app.getVersion(), trash: target => shell.trashItem( target ) } );
	ipcMain.handle( "mcpSetup", async ( event, action = "info", format = "json" ) => {
		if ( event.sender !== win.webContents || ![ "info", "copy", "check" ].includes( action ) || ![ "json", "codex" ].includes( format ) ) throw new Error( "Use MCP setup from Settings" );
		const adapter = path.join( kitFolder, "scripts", "sightline-mcp.mjs" );
		const configurations = mcpConfigurations( { adapter, profile: app.getPath( "userData" ) } );
		const installed = existsSync( adapter );
		let message = installed ? "Configuration uses this Sightline profile. Reconnect your client after copying it." : "Install or refresh the AI kit in Apps and add-ons first.";
		if ( action === "copy" ) { clipboard.writeText( configurations[format] ); message = `${ installed ? "Copied" : "Copied; install the AI kit before connecting" }. Existing client entries should be retained.`; }
		if ( action === "check" ) {
			const node = await nodeStatus();
			const kitStatus = await kit.status();
			message = !kitStatus.installed || !kitStatus.current ? "Install or refresh the AI kit in Apps and add-ons first." : !node.ready ? "Install Node.js 22.16 or later, then check again." : ( await checkMcpConnection( app.getPath( "userData" ) ) ).message;
		}
		return { configurations, installed, message };
	} );
	const externalComponents = createExternalComponents( { folder: app.getPath( "userData" ) } );
	let previousResetState = null;
	const restoreDefaults = createDefaultsRestore( {
		blocked: async () => {
			if ( settings.obsEnabled && obs.state().connection === "connected" && !obs.state().setupBusy && !obs.state().recordingBusy ) await obs.command( "test" );
			return resetBlocked( { renderer: rendererStatus, obs: obs.state(), obsEnabled: settings.obsEnabled, dirty: hasUnsavedChanges, maintaining: speech.status().downloading || kit.busy } );
		},
		confirm: async () => ( await dialog.showMessageBox( utilityWindows.dialogParent(), {
			type: "warning", title: "Restore shipped defaults", message: "Restore defaults and start setup again?",
			detail: "Sightline will restart with shipped preferences, layouts and shortcuts. Slot assignments, recent-file history and pairings are cleared; integrations start off. Unsaved Settings changes are discarded. Installed components, script files, recordings and saved service keys stay. A local settings backup is kept. OBS profiles and scenes are not changed.",
			buttons: [ "Cancel", "Restore defaults and restart" ], defaultId: 0, cancelId: 0, noLink: true
		} ) ).response === 1,
		flush: flushRecordingBeforeScriptChange,
		settle: async () => {
			await saveState( win );
			restoringDefaults = true;
			await stateWrites;
			previousResetState = await fs.readFile( path.join( app.getPath( "userData" ), "app-state.json" ), "utf8" );
		},
		replace: async () => {
			await fs.writeFile( path.join( app.getPath( "userData" ), "app-state.before-defaults.json" ), previousResetState );
			await stateManager.writeAppState( shippedState( defaultConfig, currentDeepgramApiKey, { remoteToken: newToken(), streamDeckToken: newToken(), phoneKey: newPhoneKey() } ) );
		},
		clearUi: () => win.webContents.session.clearStorageData( { storages: [ "localstorage" ] } ),
		restart: () => {
			app.relaunch();
			isClosing = true;
			// Close the owner first: reusable utility windows intercept direct
			// app.quit() to hide themselves, which can cancel an application quit.
			setImmediate( () => win.close() );
		},
		rollback: async () => {
			if ( previousResetState !== null ) await stateManager.writeAppState( JSON.parse( previousResetState ) );
			restoringDefaults = false;
			previousResetState = null;
		}
	} );
	ipcMain.handle( "restoreDefaults", event => event.sender === win.webContents ? restoreDefaults() : { ok: false, error: "Use Restore defaults in Sightline Settings." } );
	ipcMain.handle( "components", async ( event, component, action ) => {
		if ( event.sender !== win.webContents ) return { error: "Unavailable" };
		try {
			if ( component === "kit" && action === "open" ) {
				if ( !( await kit.status() ).installed ) throw new Error( "Install the AI kit first" );
				const error = await shell.openPath( kitFolder );
				if ( error ) throw new Error( error );
			} else if ( component === "kit" ) await kit.change( action );
			else if ( [ "obs", "streamdeck" ].includes( component ) && action === "locate" ) {
				const parent = utilityWindows.dialogParent();
				const chosen = await dialog.showOpenDialog( parent, {
					title: `Locate ${ component === "obs" ? "OBS Studio" : "Stream Deck" }`,
					properties: [ process.platform === "darwin" ? "openDirectory" : "openFile" ],
					...( process.platform === "win32" ? { filters: [ { name: "Application", extensions: [ "exe" ] } ] } : {} )
				} );
				if ( !chosen.canceled && chosen.filePaths[0] ) await externalComponents.locate( component, chosen.filePaths[0] );
			} else if ( component !== undefined ) throw new Error( "Unknown component" );
			const [ kitStatus, node, external ] = await Promise.all( [ kit.status(), nodeStatus(), externalComponents.status() ] );
			return { speech: speech.status(), kit: kitStatus, node, ...external };
		} catch ( err ) {
			return { error: err.message };
		}
	} );
	ipcMain.on( "copyAiPrompt", () => copyAiPrompt( win ) );
	ipcMain.handle( "scriptReviewHtml", async ( event, text ) => {
		if ( event.sender !== win.webContents || typeof text !== "string" ) throw new Error( "Script text required" );
		if ( text.length > 2e6 ) throw new Error( "Review scripts smaller than 2 MB" );
		return convertMarkdown( text );
	} );

	ipcMain.on( "openGoogleDoc", async ( _event, link ) => {
		try {
			const { file, title } = await googleDocs.open( link );
			if ( await openScriptFile( file ) ) {
				win.webContents.send( "googleDocResult", { ok: true } );
				win.webContents.send( "toast", `Opened “${ title }” from Google Docs` );
			} else {
				win.webContents.send( "googleDocResult", { ok: true } );
			}
		} catch ( err ) {
			console.log( "Google Docs:", err.message );
			win.webContents.send( "googleDocResult", {
				ok: false,
				message: GOOGLE_DOC_MESSAGES[err.reason] ?? "Couldn't open that doc"
			} );
		}
	} );
	win.on( "closed", () => guide.close() );
	controlWindow = createControl( {
		dir: __dirname,
		prompter: win,
		getSettings: () => settings,
		saveSettings: partial => updateSettings( partial ),
		// Moving the window only needs saving, not a full settings update.
		saveBounds: ( bounds ) => {
			settings.controlBounds = bounds;
			saveState( win );
		}
	} );
	controlWindow.apply();
	// --- Phone remote ---
	async function phoneInfo() {
		const address = lanAddress();
		const url = address ? `http://${ address }:${ settings.phonePort }/?k=${ phoneKey }` : null;
		const running = !!phoneServer;
		return {
			enabled: !!settings.phoneRemote,
			running,
			url: running ? url : null,
			qr: running && url ? await QRCode.toDataURL( url, { margin: 1, width: 240 } ) : null,
			error: phoneError ?? ( settings.phoneRemote && !address ? "No network connection found" : null )
		};
	}
	const sendPhoneInfo = async () => win.webContents.send( "phoneInfo", await phoneInfo() );

	async function syncPhoneServer( restart = false ) {
		const wanted = settings.phoneRemote ? settings.phonePort : null;
		if ( !restart && phoneServer?.phonePort === wanted && phoneServer ) return;
		if ( !restart && !phoneServer && !wanted ) return;
		if ( phoneServer ) {
			phoneServer.closeAllConnections?.();
			await new Promise( r => phoneServer.close( r ) );
			phoneServer = null;
		}
		phoneError = null;
		if ( wanted ) {
			phoneServer = startPhoneServer( {
				port: wanted,
				key: phoneKey,
				pagePath: path.join( __dirname, "client", "phone.html" ),
				getStatus: () => {
					// The phone needs slot availability, never local script paths.
					const state = remoteStatus();
					delete state.file;
					state.slots = state.slots.map( s => ( { slot: s.slot, file: !!s.file } ) );
					return state;
				},
				onCommand: runPadCommand,
				onError: ( err ) => {
					phoneError = err.code === "EADDRINUSE" ? `Port ${ wanted } is already in use` : err.message;
					phoneServer = null;
					sendPhoneInfo();
				}
			} );
			phoneServer.phonePort = wanted;
			const server = phoneServer;
			controlObservers.add( server.observeControls );
			server.once( "close", () => controlObservers.delete( server.observeControls ) );
		}
		await sendPhoneInfo();
	}
	ipcMain.on( "getPhoneInfo", () => sendPhoneInfo() );
	ipcMain.on( "newPhoneKey", async () => {
		phoneKey = newPhoneKey();
		await saveState( win );
		await syncPhoneServer( true );
	} );
	syncPhoneServer();

	onSettingsChanged = () => {
		syncObsSettings();
		syncRemoteServer();
		syncPhoneServer();
		controlPad.apply();
		controlWindow.apply();
		framingGuide.apply();
		preRecord?.sync();
	};
	syncObsSettings();
	// Samples stay viewable in the editor; only Save a copy can create an editable file.
	function isSampleFile( file ) {
		if ( !file ) return false;
		const folder = path.dirname( path.resolve( file ) );
		return [ path.join( app.getPath( "userData" ), "samples" ), path.join( __dirname, "samples" ) ]
			.some( dir => path.relative( dir, folder ) === "" );
	}
	async function openSample( name ) {
		const sample = SAMPLE_SCRIPTS.find( s => s.file === name );
		if ( !sample ) return null;
		const dir = path.join( app.getPath( "userData" ), "samples" );
		await fs.mkdir( dir, { recursive: true } );
		const copy = path.join( dir, sample.file );
		await fs.copyFile( path.join( __dirname, "samples", sample.file ), copy );
		return openScriptFile( copy );
	}
	openSampleRef = openSample;
	ipcMain.on( "openSample", ( _event, name ) => openSample( name ) );

	ipcMain.on( "getRemoteInfo", () => win.webContents.send( "remoteInfo", remoteInfo() ) );
	ipcMain.on( "getAppInfo", () =>
		win.webContents.send( "appInfo", {
			version: app.getVersion(),
			releaseDate: releaseDate(),
			electron: process.versions.electron,
			platform: process.platform
		} )
	);
	// Settings > About > Check for updates, and a quiet check at start-up:
	// asks GitHub for the latest release and says if it's newer. Nothing is
	// downloaded, and nothing is sent but the request itself.
	ipcMain.on( "checkForUpdates", async ( _event, { quiet = false } = {} ) => {
		win.webContents.send( "updateInfo", { quiet, ...await latestRelease() } );
	} );
	setTimeout( () => {
		if ( settings.checkUpdates === false ) return;
		latestRelease().then( ( info ) => {
			if ( info.newer && win && !win.isDestroyed() ) win.webContents.send( "updateInfo", { quiet: true, ...info } );
		} );
	}, 8000 );

	ipcMain.on( "newRemoteToken", async () => {
		remoteToken = newToken();
		await saveState( win );
		if ( remoteServer ) {
			await closeServer( remoteServer );
			remoteServer = null;
		}
		await syncRemoteServer();
	} );
	ipcMain.on( "rendererStatus", ( _event, status ) => {
		if ( status && typeof status === "object" ) rendererStatus = status;
		controlPad?.sendStatus( rendererStatus );
		// The control window shows the broadcast settings too (size, mirror…).
		controlWindow?.sendStatus( remoteStatus() );
		publishRemoteState();
	} );
	ipcMain.on( "getCaptureOverride", ( event ) => {
		if ( event.sender === win.webContents ) event.sender.send( "captureOverride", captureOverride() );
	} );
	ipcMain.on( "setCaptureOverride", ( event, enabled ) => {
		if ( event.sender !== win.webContents ) return;
		setCaptureOverride( enabled );
		framingGuide?.apply();
		logProblem( `Debug capture override ${ captureOverride() ? "on" : "off" }` );
		publishRemoteState();
	} );
	syncRemoteServer();

	ipcMain.on( "exportSettings", async () => {
		const result = await dialog.showSaveDialog( win, {
			title: "Save settings",
			defaultPath: "teleprompter-settings.json",
			filters: SETTINGS_FILTERS
		} );
		if ( result.canceled || !result.filePath ) return;
		const shareable = { ...settings };
		for ( const key of PROTECTED_SETTINGS ) delete shareable[key];
		const values = {
			...shareable,
			fontSize: currentFontSize,
			opacity: currentOpacity,
			mirrored: currentMirrored,
			voiceResponsiveness: currentAutoScrollSpeed
		};
		try {
			await fs.writeFile(
				result.filePath,
				serializeSettings( values, result.filePath ),
				"utf-8"
			);
			win.webContents.send(
				"notice",
				`Settings saved to ${ path.basename( result.filePath ) }`
			);
		} catch ( err ) {
			dialog.showErrorBox( "Couldn't save the settings", err.message );
		}
	} );

	ipcMain.on( "importSettings", async () => {
		const result = await dialog.showOpenDialog( win, {
			title: "Load settings",
			properties: [ "openFile" ],
			filters: [
				{ name: "Settings (JSON or XML)", extensions: [ "json", "xml" ] },
				...SETTINGS_FILTERS
			]
		} );
		if ( result.canceled ) return;
		const filePath = result.filePaths[0];
		try {
			const values = parseSettings(
				await fs.readFile( filePath, "utf-8" ),
				filePath
			);
			await applySettingValues( values );
			win.webContents.send(
				"notice",
				`Settings loaded from ${ path.basename( filePath ) }`
			);
		} catch ( err ) {
			dialog.showErrorBox( "Couldn't load the settings", err.message );
		}
	} );
	ipcMain.on( "openDroppedFile", ( _event, filePath ) => {
		if ( typeof filePath === "string" && filePath ) openScriptFile( filePath );
	} );
	ipcMain.on( "popupMenu", ( _event, x, y ) => {
		Menu.getApplicationMenu()?.popup( {
			window: win,
			x: Math.round( x ),
			y: Math.round( y )
		} );
	} );

	// Editor IPC handlers
	ipcMain.handle( "beginQuickEdit", async event => {
		if ( event.sender !== win.webContents || rendererStatus.scrolling || rendererStatus.preparing || hasUnsavedChanges || quickEditSession ) return { ok: false, error: "Pause prompting and finish other edits first." };
		if ( !currentFilePath || ![ ".md", ".markdown", ".txt" ].includes( path.extname( currentFilePath ).toLowerCase() ) ) return { ok: false, error: "Quick edit is available for saved Markdown and text scripts. Use Edit for other files." };
		if ( isSampleFile( currentFilePath ) ) return { ok: false, error: "Sample scripts are read-only. Use Edit > Save a copy first." };
		try {
			const text = await fs.readFile( currentFilePath, "utf8" );
			quickEditSession = { id: randomUUID(), file: currentFilePath, text, watcherWasPaused: watcherPaused };
			watcherPaused = true;
			return { ok: true, id: quickEditSession.id, text, file: currentFilePath };
		} catch ( error ) { return { ok: false, error: error.message }; }
	} );
	ipcMain.handle( "saveQuickEdit", async ( event, patch ) => {
		if ( event.sender !== win.webContents || !quickEditSession || patch?.id !== quickEditSession.id || currentFilePath !== quickEditSession.file || rendererStatus.scrolling ) return { ok: false, error: "Pause prompting and reopen this paragraph before saving." };
		try {
			if ( isSampleFile( currentFilePath ) ) throw new Error( "Save an editable copy first." );
			const current = await fs.readFile( currentFilePath, "utf8" );
			if ( current !== quickEditSession.text ) throw new Error( "The script changed outside Sightline. Cancel and reopen it; your draft is still here to copy." );
			const text = applyQuickEdit( current, patch );
			await fs.writeFile( currentFilePath, text, "utf8" );
			quickEditSession.text = text;
			lastQuickEditWrite = { file: currentFilePath, text };
			hasUnsavedChanges = false;
			const html = await readAndConvertScript( currentFilePath );
			return { ok: true, html, snapshot: scriptSnapshots.get( html ) ?? null };
		} catch ( error ) { return { ok: false, error: error.message }; }
	} );
	ipcMain.handle( "endQuickEdit", async ( event, id ) => {
		if ( event.sender !== win.webContents || !quickEditSession || id !== quickEditSession.id ) return { ok: true };
		const previous = quickEditSession;
		quickEditSession = null;
		watcherPaused = previous.watcherWasPaused;
		if ( currentFilePath === previous.file && await readRawMarkdown( currentFilePath ) !== previous.text ) {
			const html = await readAndConvertScript( currentFilePath );
			return { ok: true, html, snapshot: scriptSnapshots.get( html ) ?? null };
		}
		return { ok: true };
	} );
	ipcMain.on( "requestRawMarkdown", async () => {
		if ( currentFilePath && isRichFile( currentFilePath ) ) {
			const kind = ( await googleDocs.sourceOf( currentFilePath ) )
				? "google"
				: path.extname( currentFilePath ).toLowerCase() === ".pdf" ? "pdf" : "rich";
			win.webContents.send( "editorUnavailable", path.basename( currentFilePath ), kind );
		} else if ( currentFilePath ) {
			const raw = await readRawMarkdown( currentFilePath );
			win.webContents.send( "rawMarkdown", raw, currentFilePath, { readOnly: isSampleFile( currentFilePath ) } );
		} else {
			win.webContents.send( "rawMarkdown", "", null );
		}
	} );

	async function saveFileAs( content ) {
		const sample = isSampleFile( currentFilePath );
		const defaultPath = sample
			? path.join( app.getPath( "documents" ), `${ path.basename( currentFilePath, path.extname( currentFilePath ) ) } - my copy.md` )
			: currentFilePath && !isRichFile( currentFilePath ) ? currentFilePath : "untitled.md";
		const result = await dialog.showSaveDialog( win, {
			title: sample ? "Save an editable copy of this sample" : "Save script as",
			defaultPath,
			filters: [
				{ name: "Markdown", extensions: [ "md", "txt" ] },
				{ name: "All Files", extensions: [ "*" ] }
			]
		} );
		if ( !result.canceled && result.filePath ) {
			if ( isSampleFile( result.filePath ) ) {
				win.webContents.send( "toast", "Samples are read-only. Choose another folder for your copy." );
				win.webContents.send( "saveResult", false, null );
				return;
			}
			try {
				await fs.writeFile( result.filePath, content, { encoding: "utf-8" } );
				currentFilePath = result.filePath;
				hasUnsavedChanges = false;
				addRecentFile( result.filePath );
				slots[activeSlot] = { path: result.filePath, scrollY: 0, section: 0 };
				refreshMenus();
				const md = await readAndConvertScript( result.filePath );
				sendScriptContent( win, md );
				win.webContents.send( "saveResult", true, result.filePath );
				sendSlots();
				await saveState( win );
			} catch ( err ) {
				console.log( "Save As error:", err );
				win.webContents.send( "saveResult", false, null );
			}
		} else win.webContents.send( "saveResult", false, null );
	}

	ipcMain.on( "saveFile", async ( _event, content ) => {
		if ( isSampleFile( currentFilePath ) ) {
			win.webContents.send( "toast", "Sample scripts are read-only. Use Save a copy to make your own version." );
			win.webContents.send( "saveResult", false, null );
			return;
		}
		if ( currentFilePath ) {
			try {
				await fs.writeFile( currentFilePath, content, { encoding: "utf-8" } );
				hasUnsavedChanges = false;
				const md = await readAndConvertScript( currentFilePath );
				sendScriptContent( win, md );
				win.webContents.send( "saveResult", true, currentFilePath );
			} catch ( err ) {
				console.log( "Save error:", err );
				win.webContents.send( "saveResult", false, currentFilePath );
			}
		} else {
			await saveFileAs( content );
		}
	} );

	// Rehearsal timer: write a practice run's section times into the script.
	ipcMain.on( "applySectionTargets", async ( _event, targets ) => {
		const toast = text => win.webContents.send( "toast", text );
		if ( !currentFilePath ) return toast( "Save the script first, then try again" );
		if ( isSampleFile( currentFilePath ) ) return toast( "Save an editable copy before applying rehearsal targets" );
		if ( isRichFile( currentFilePath ) ) {
			return toast( "Targets can only be written into .md and .txt scripts" );
		}
		if ( hasUnsavedChanges ) return toast( "Save or discard your edits first" );
		try {
			const raw = await fs.readFile( currentFilePath, "utf-8" );
			const { text, changed } = setSectionTargets( raw, targets ?? {} );
			if ( !changed ) return toast( "No sections to update" );
			await fs.writeFile( currentFilePath, text, "utf-8" );
			sendScriptContent( win, await readAndConvertScript( currentFilePath ) );
			toast( `Targets saved for ${ changed } section${ changed === 1 ? "" : "s" }` );
		} catch ( err ) {
			console.log( "Targets error:", err );
			toast( "Couldn't save the targets" );
		}
	} );

	ipcMain.on( "saveFileAs", async ( _event, content ) => {
		await saveFileAs( content );
	} );

	ipcMain.on( "editorDirty", ( _event, dirty ) => {
		hasUnsavedChanges = dirty;
	} );

	ipcMain.on( "pauseWatcher", () => {
		watcherPaused = true;
	} );

	ipcMain.on( "resumeWatcher", () => {
		watcherPaused = false;
	} );

	ipcMain.on( "previewMarkdown", async ( _event, markdown ) => {
		const html = await convertMarkdown( markdown );
		win.webContents.send( "content", html, scriptSnapshots.get( html ) ?? null );
	} );

	ipcMain.on( "reloadContent", async () => {
		if ( currentFilePath ) {
			const md = await readAndConvertScript( currentFilePath );
			if ( md ) {
				sendScriptContent( win, md );
			}
		}
	} );

	ipcMain.on( "saveAndClose", async () => {
		isClosing = true;
		await saveState( win );
		win.close();
	} );

	ipcMain.on( "getDeepgramKey", () => {
		win.webContents.send( "deepgramKey", {
			key: currentDeepgramApiKey,
			error: currentDeepgramApiKey ? null : "No Deepgram API key saved."
		} );
	} );

	ipcMain.on( "setDeepgramKey", async ( _event, key ) => {
		const trimmed = typeof key === "string" ? key.trim() : "";
		currentDeepgramApiKey = trimmed || null;
		await saveState( win );
		win.webContents.send( "deepgramKeySaved", {
			hasKey: !!currentDeepgramApiKey
		} );
		sendSettings();
	} );

	ipcMain.on( "getAudioDeviceId", () => {
		win.webContents.send( "audioDeviceId", { deviceId: currentAudioDeviceId } );
	} );

	ipcMain.on( "setAudioDeviceId", async ( _event, deviceId ) => {
		const value = typeof deviceId === "string" && deviceId ? deviceId : null;
		currentAudioDeviceId = value;
		await saveState( win );
	} );

	// Settings page IPC
	ipcMain.on( "getSettings", () => {
		sendSettings();
	} );
	ipcMain.handle( "applyPreferences", async ( event, payload = {} ) => {
		if ( event.sender !== win.webContents ) return { ok: false, error: "Use the app’s Settings window" };
		const before = { settings, fontSize: currentFontSize, opacity: currentOpacity, mirrored: currentMirrored, speed: currentAutoScrollSpeed, device: currentAudioDeviceId, key: currentDeepgramApiKey };
		let previousPassword, passwordChanged = false;
		try {
			const partial = settingsValues( payload.settings ?? {}, defaultSettings );
			if ( payload.mirrored !== undefined && ![ "off", "horizontal", "vertical", "both" ].includes( payload.mirrored ) ) throw new Error( "Invalid mirroring mode" );
			for ( const [ key, min, max ] of [ [ "fontSize", 1, 8 ], [ "opacity", 0, 1 ], [ "autoScrollSpeed", 0.1, 3 ] ] ) {
				if ( Object.hasOwn( payload, key ) && ( !Number.isFinite( payload[key] ) || payload[key] < min || payload[key] > max ) ) throw new Error( `Invalid ${ key }` );
			}
			if ( Object.hasOwn( payload, "audioDeviceId" ) && payload.audioDeviceId !== null && ( typeof payload.audioDeviceId !== "string" || payload.audioDeviceId.length > 512 ) ) throw new Error( "Invalid microphone selection" );
			if ( Object.hasOwn( payload, "deepgramKey" ) && ( typeof payload.deepgramKey !== "string" || payload.deepgramKey.length > 512 ) ) throw new Error( "Invalid speech-service key" );
			if ( payload.obs ) {
				const options = payload.obs, host = String( options.host ?? "127.0.0.1" ).trim(), port = Number( options.port );
				obsAddress( host, port );
				if ( options.followPrompter !== settings.obsFollowPrompter && [ "recording", "paused" ].includes( obs.state().recording ) ) throw new Error( "Finish recording before changing linked recording mode" );
				if ( options.password !== undefined && ( typeof options.password !== "string" || options.password.length > 4096 ) ) throw new Error( "Invalid OBS password" );
				Object.assign( partial, { obsEnabled: options.enabled === true, obsHost: host, obsPort: port, obsControls: options.controls === true, obsFollowPrompter: options.followPrompter === true, obsMarkers: options.markers === true, obsRecordedSlate: options.recordedSlate === true } );
				if ( options.password !== undefined || options.clearPassword ) {
					previousPassword = await obsCredentials.read();
					await obsCredentials.write( options.clearPassword ? "" : options.password );
					passwordChanged = true;
				}
				obsPassword = options.enabled ? await obsCredentials.read() : "";
			}
			currentFontSize = payload.fontSize ?? currentFontSize;
			currentOpacity = payload.opacity ?? currentOpacity;
			currentMirrored = payload.mirrored ?? currentMirrored;
			currentAutoScrollSpeed = payload.autoScrollSpeed ?? currentAutoScrollSpeed;
			if ( Object.hasOwn( payload, "audioDeviceId" ) ) currentAudioDeviceId = payload.audioDeviceId || null;
			if ( payload.clearDeepgramKey === true ) currentDeepgramApiKey = null;
			else if ( payload.deepgramKey?.trim() ) currentDeepgramApiKey = payload.deepgramKey.trim();
			await updateSettings( partial );
			win.webContents.send( "fontSize", currentFontSize );
			win.webContents.send( "opacity", currentOpacity );
			win.webContents.send( "mirrored", currentMirrored );
			win.webContents.send( "autoScrollSpeed", currentAutoScrollSpeed );
			win.webContents.send( "audioDeviceId", { deviceId: currentAudioDeviceId } );
			return { ok: true, settings: { ...settings, hasDeepgramKey: !!currentDeepgramApiKey }, fontSize: currentFontSize, opacity: currentOpacity, mirrored: currentMirrored, autoScrollSpeed: currentAutoScrollSpeed, audioDeviceId: currentAudioDeviceId, obs: { hasPassword: await obsCredentials.hasSaved() } };
		} catch ( error ) {
			if ( passwordChanged ) await obsCredentials.write( previousPassword ).catch( () => {} );
			obsPassword = before.settings.obsEnabled ? await obsCredentials.read().catch( () => "" ) : "";
			currentFontSize = before.fontSize;
			currentOpacity = before.opacity;
			currentMirrored = before.mirrored;
			currentAutoScrollSpeed = before.speed;
			currentAudioDeviceId = before.device;
			currentDeepgramApiKey = before.key;
			if ( settings !== before.settings ) await updateSettings( before.settings ).catch( () => {} );
			return { ok: false, error: error.message };
		}
	} );
	const exportTheme = async ( input ) => {
		const theme = normaliseReadingTheme( input );
		const filename = `${ theme.name.replace( /[^\da-z-]+/gi, "-" ).replace( /^-|-$/g, "" ) || "Sightline-reading" }.sightline-theme.json`;
		const result = await dialog.showSaveDialog( utilityWindows?.dialogParent() ?? win, { title: "Export reading theme", defaultPath: path.join( app.getPath( "documents" ), filename ), filters: [ { name: "Reading theme", extensions: [ "json" ] } ] } );
		if ( result.canceled || !result.filePath ) return { cancelled: true };
		await writeReadingTheme( result.filePath, theme );
		return { path: result.filePath };
	};
	ipcMain.handle( "exportReadingTheme", async ( _event, input ) => {
		try {
			return { ok: true, ...await exportTheme( input ) };
		} catch ( error ) {
			return { ok: false, error: error.message };
		}
	} );
	ipcMain.handle( "saveReadingTheme", async ( _event, payload = {} ) => {
		try {
			const theme = normaliseReadingTheme( { ...payload.theme, id: undefined } );
			const library = normaliseReadingThemes( [ ...( settings.readingThemes ?? [] ), theme ] );
			await updateSettings( { readingThemes: library } );
			let copy = {};
			if ( payload.exportCopy === true ) {
				try {
					copy = await exportTheme( theme );
				} catch ( error ) {
					copy = { exportError: error.message };
				}
			}
			return { ok: true, theme, ...copy };
		} catch ( error ) {
			return { ok: false, error: error.message };
		}
	} );
	ipcMain.handle( "importReadingTheme", async () => {
		try {
			const result = await dialog.showOpenDialog( utilityWindows?.dialogParent() ?? win, { title: "Import reading theme", properties: [ "openFile" ], filters: [ { name: "Reading theme", extensions: [ "json" ] } ] } );
			if ( result.canceled || !result.filePaths[0] ) return { ok: true, cancelled: true };
			const input = await readReadingTheme( result.filePaths[0] );
			const theme = normaliseReadingTheme( { ...input, id: undefined } ), library = settings.readingThemes ?? [];
			const original = theme.name;
			for ( let n = 2; library.some( item => item.name.toLocaleLowerCase() === theme.name.toLocaleLowerCase() ); n++ ) theme.name = `${ original.slice( 0, 52 ) } (${ n })`;
			await updateSettings( { readingThemes: normaliseReadingThemes( [ ...library, theme ] ) } );
			return { ok: true, theme };
		} catch ( error ) {
			return { ok: false, error: error.message };
		}
	} );

	ipcMain.on( "setOverlayClean", ( event, value ) => {
		if ( event.sender === win.webContents && typeof value === "boolean" ) framingGuide?.setOverlayClean( value );
	} );
	ipcMain.on( "setIgnoreMouse", ( event, ignore ) => {
		if ( event.sender === win.webContents && settings.clickThrough ) win.setIgnoreMouseEvents( !!ignore, { forward: true } );
	} );

	// Works even when another app has focus, so click-through can always be undone.
	globalShortcut.register( "CommandOrControl+Shift+X", async () => {
		const on = !settings.clickThrough;
		await updateSettings( { clickThrough: on } );
		if ( !on ) win.webContents.send( "showOverlayControls" );
		win.webContents.send(
			"toast",
			on ? "Click-through on · clicks go to the window behind · Ctrl+Shift+X to stop" : "Click-through off"
		);
	} );
	app.on( "will-quit", () => globalShortcut.unregisterAll() );

	ipcMain.on( "saveSettings", async ( _event, partial ) => {
		if ( partial && typeof partial === "object" ) {
			if ( Object.hasOwn( partial, "inputMappings" ) ) {
				try {
					partial.inputMappings = partial.inputMappings === null ? null : normaliseMappings( partial.inputMappings );
				} catch ( err ) {
					win.webContents.send( "toast", err.message );
					return;
				}
			}
			await updateSettings( partial );
		}
	} );

	ipcMain.on( "browseCuesFile", async () => {
		const result = await dialog.showOpenDialog( utilityWindows?.dialogParent() ?? win, {
			properties: [ "openFile" ],
			filters: [
				{ name: "Cues", extensions: [ "yaml", "yml" ] },
				{ name: "All Files", extensions: [ "*" ] }
			]
		} );
		if ( !result.canceled ) {
			win.webContents.send( "cuesFileChosen", result.filePaths[0] );
		}
	} );

	// On startup, reopen the active slot where the reader left it. With no
	// scripts at all (a first run), open the welcome tour instead.
	win.webContents.once( "did-finish-load", async () => {
		const slot = slots[activeSlot];
		if ( !slots.some( Boolean ) ) {
			await openSample( "welcome.md" );
			setTimeout( () => { if ( !win.isDestroyed() ) win.webContents.send( "offerGuidedTour" ); }, 1000 );
		} else if ( slot?.path ) {
			const md = await openScriptFile( slot.path, {
				scrollY: slot.scrollY ?? 0,
				section: slot.section ?? 0
			} );
			if ( !md ) {
				slots[activeSlot] = null;
				sendScriptContent( win, emptySlotHtml( activeSlot ) );
			}
		} else if ( slots.some( Boolean ) ) {
			sendScriptContent( win, emptySlotHtml( activeSlot ) );
		}
	} );
} );
