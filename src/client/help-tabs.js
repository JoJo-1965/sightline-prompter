import { SHORTCUTS } from "./shortcuts.js";
import { COMMAND_HELP } from "./voice-commands.js";

const section = ( title, rows ) => ( { section: title, keys: rows.map( ( [ key, text ] ) => [ [ key ], text ] ) } );
const guideRows = [
	[ "Ctrl+Shift+H", "Show/unlock the head guide, or hide it when unlocked (global)" ],
	[ "Ctrl+Alt+H", "Fullscreen on its current screen / restore the saved window (global)" ],
	[ "Guide adjustments", "Toggle via prompter, Tools or Adjust, even in fullscreen. Done/Escape hides" ],
	[ "Fit the head", "Set eye centre/level, Lock eye position, then Top/Bottom and Left/Right. Both eyes stay fixed" ],
	[ "Background / Outline", "Dim the preview behind the guide (0–80%) or change line opacity separately" ],
	[ "Clean / Lock", "Hide the guide bar / pass clicks through. Floating adjustments remain accessible; Ctrl+Shift+H restores the bar" ],
	[ "Save as ideal / Back to ideal", "Save a framing reference, or restore the actual outline to it (manual, no face tracking)" ],
	[ "Recording reference", "Save the actual pose for this recording; Restore saved position recalls it without changing Ideal. The edit pack keeps both" ],
	[ "Overall proportions", "Size, Width and Height preserve the eyes. Centre window / Beside prompter recall overlay placements" ],
	[ "Projector stack", "OBS preview at the bottom, guide in the middle, prompter text above" ],
	[ "Stream Deck", "Guide key: visibility, fullscreen, adjustments and ideal reference. Plugin 0.2 adds eye/edge dials with eye lock" ]
];
export function voiceHelpTabs( settings ) {
	if ( settings.speechEnabled === false || settings.microphoneEnabled === false || settings.voiceCommands === "off" ) return [];
	const groups = new Map();
	for ( const [ say, does, category ] of COMMAND_HELP ) {
		const obs = category === "OBS" || say === "record take · finish recording";
		if ( obs && ( !settings.obsEnabled || !settings.obsControls ) ) continue;
		const label = category ?? ( obs ? "OBS" : [ "again", "marker", "back to the marker", "keeper · scrap that" ].includes( say ) ? "Takes" : say === "bigger · smaller" ? "Display" : "Reading" );
		if ( !groups.has( label ) ) groups.set( label, [] );
		groups.get( label ).push( [ say, does ] );
	}
	return [ ...groups ].map( ( [ label, rows ] ) => ( { label, sections: [ section( label, rows ) ] } ) );
}
export function helpTabs( settings, notes = false ) {
	const get = name => SHORTCUTS.find( s => s.section === name );
	const guideKeys = new Set( [ "Ctrl+Shift+H", "Ctrl+Alt+H" ] );
	const takeKeys = new Set( [ "B", "K", "Shift+K", "Ctrl+Shift+R", "Ctrl+B", "Shift+B" ] );
	const scrolling = get( "Scrolling" );
	const reading = { ...scrolling, keys: scrolling.keys.filter( ( [ combos ] ) => !takeKeys.has( combos[0] ) ) };
	const takes = { section: "Takes, markers and exports", keys: scrolling.keys.filter( ( [ combos ] ) => takeKeys.has( combos[0] ) ) };
	const display = { ...get( "Window" ), keys: get( "Window" ).keys.filter( ( [ combos ] ) => !guideKeys.has( combos[0] ) && !( combos[0] === "Ctrl+Shift+P" && settings.padEnabled === false ) && !( combos[0] === "Ctrl+Shift+D" && settings.microphoneEnabled === false ) ) };
	const readingSections = [ reading ];
	readingSections.push( section( "Prepare a session", [
		[ "Toolbar and session status", "When the toolbar hides, section and recorder controls move to the top. They stay put under the pointer; move into the clear top edge to reveal the toolbar. The script keeps its position" ],
		[ "Voice / Page / Scroll", "Choose a toolbar reading mode while paused; Page has Previous/Next buttons and can page plain paragraphs. Your explicit choice can override a script mode for the open script" ],
		[ "Page sightline and Next cue", "Page starts the opening words near your reading line. Longer pages start higher to fit. Silent [NEXT: Title] cues stay on the current page during delivery when inline directions are visible" ],
		[ "Clean view / Click-through / On top", "Call-overlay controls on the toolbar. Recover clean chrome using the top-edge Show controls tab or Escape; global Ctrl+Shift+X off also restores controls" ],
		[ "Ctrl+E > Auto format…", "Preview plain-text paragraphs/sections and optional starter cues/checks/pace; no recorder or forced stop is added. Apply changes the editor; Undo and Save apply" ],
		[ "Ctrl+E > Insert…", "Insert a code, speaker direction, pointing cue or production note at the cursor. Edit selected values; normal Undo/Save apply. Samples need Save a copy" ],
		[ "Tools > Prepare to record", "Local camera alignment, optional head detection, audio check and reviewed test clip; explicitly save or restore a fixed recording reference" ],
		[ "Help > Getting started", "Choose your initial setup or reopen it later; optional tools can be skipped" ],
		[ "Setup > Restore defaults", "Confirms a restart into initial setup. Components, scripts, recordings and service keys stay; preferences and pairings reset" ],
		[ "Tools > Session check", "Links to script, sound, framing, enabled recording and sync checks; Refresh updates known status" ]
	] ) );
	if ( notes ) readingSections.push( get( "Notes" ) );
	if ( settings.scrollMode === "voice" && settings.speechEnabled !== false && settings.microphoneEnabled !== false ) readingSections.push( get( "Voice scroll sync" ) );
	const recording = [ takes ];
	recording.push( section( "Recording preparation", [
		[ "Production comments", "HTML comments show while paused and hide during delivery. Review keeps inline [smile] directions; delivery uses the HUD" ],
		[ "HUD cues", "Gold delivery cues and pointing targets follow the script. Side targets bisect the head-edge/screen-edge gaps, below the saved eyes and behind your words" ],
		[ "HUD visibility", "Reading > Text and directions > Inline directions; optional HUD cues on/off in pad, phone or mappings. Companion 0.2.1.6 adds Display > HUD cues" ],
		[ "Spoken heading lead-in", "In Voice mode enable Reading > Mode and pace > Start from section heading. Warm up, read the title, settle and deliver the body; the editor trims the heading from the recording" ],
		[ "Sound checks", "Room baseline stays quiet; voice sampling waits for speech, ends on silence or at ten seconds. No speech is incomplete. Gain is unchanged" ],
		[ "Dialog voice actions", "With listening enabled, say an enabled foreground button label: Continue, Check again, Close or its next-step words. Hidden/disabled/background actions and native OS prompts are excluded" ],
		[ "Wake word", "Voice settings offers Sightline, Prompter, Computer, Teleprompter or Director; your current choice is retained" ]
	] ) );
	recording.push( section( "Rehearsal review", [
		[ "Tools > Script & rehearsal review", "Review finished takes: pace, sentence alignment and logged rereads. Unmatched text is not proof of a missed line" ],
		[ "Recordings > Coach", "Review an earlier saved session; its edit pack also includes rehearsal-coach.json" ],
		[ "Recording > Takes", "Optional recognised filler/repetition counts during voice following only; off by default, with no extra transcript/audio" ]
	] ) );
	if ( settings.obsEnabled ) {
		const rows = [
			[ "Connections > OBS integration > Connection", "Saved address, port and protected password; Apply, then Test saved connection. Connection and recording state are shown separately" ],
			[ "OBS integration > Profile and scenes", "Review a separate profile/scenes plan using configured sources, with OBS outputs stopped; physical recording checks remain" ],
			[ "Status only", "Read recording status without starting or stopping OBS" ],
			[ "Edit pack", "Confirmed recording paths and observations stay in the take log" ],
			[ "Disable OBS", "Disconnects Sightline; leaves an existing OBS recording running" ]
		];
		if ( settings.obsControls ) rows.splice( 2, 0,
			[ "Record take", "Confirm OBS recording before starting the prompter's normal slate/countdown" ],
			[ "Finish recording", "Pause prompting, stop OBS and retain its confirmed file path" ],
			[ "Link recording to prompting", "Connections > OBS integration > Recording control: opt in to start with Play, pause/resume with prompting, and stop at the end. Continuous is the default" ],
			[ "Record on / off / pause / resume", "Explicit voice commands or optional {record: …} directives. Requires recording permission; directives never run on load" ],
			[ "Recording pill", "OFF green · RECORDING red · PAUSED orange · UNKNOWN grey. Remains visible when the toolbar hides" ] );
		if ( settings.obsControls && settings.obsMarkers ) rows.push( [ "Chapters", "Optional section/marker chapters, where the OBS format supports them" ] );
		if ( settings.obsControls && settings.obsRecordedSlate ) rows.push( [ "Recorded slate", "With OBS stopped: Apply, then Prepare recorded slate. Records its flash/tone on track 1; the guide stays separate" ] );
		if ( settings.obsControls && settings.streamDeck ) rows.push( [ "Stream Deck", "Record take / Finish recording keys and optional OBS layouts in the companion plug-in" ] );
		recording.push( section( "OBS recording", rows ) );
	}
	const tabs = [
		{ label: "Reading", sections: readingSections },
		{ label: "Scripts", sections: [ get( "Scripts and slots" ), get( "Script mark-up" ) ] },
		{ label: "Display", sections: [ get( "Text and layout" ), display ] },
		{ label: "Recording", sections: recording },
		{ label: "Head guide", sections: [ section( "Camera framing", guideRows.filter( ( [ label ] ) => label !== "Stream Deck" || settings.streamDeck ) ) ] }
	];
	tabs.push( { label: "Connections", sections: [ section( "Inputs and add-ons", [
		...( settings.keyboardMappingsEnabled !== false ? [ [ "Keyboard and clickers", "Choose an action, assign a plain key or Shift combination, then Apply. System shortcuts stay reserved; mappings stop during typing, editing and Settings" ] ] : [] ),
		...( settings.gamepadEnabled !== false ? [ [ "Game controller", "Assign controller buttons in Connections > Game controller. Apply saves the draft; resetting one input type preserves the other" ] ] : [] ),
		...( settings.padEnabled !== false || settings.phoneRemote ? [ [ "Pad and phone buttons", "Choose and arrange shared actions. Named button selection and Earlier/Later replace numbered pages" ] ] : [] ),
		...( settings.obsEnabled && settings.obsControls ? [ [ "Finish recording hold", "Pad and phone require one second by default. Release early to cancel; Stream Deck has its own per-key setting" ] ] : [] ),
		[ "Call overlay controls", "Optional pad/phone preset; Stream Deck Display adds Clean view and On top in companion 0.2.1.7. Operator mode buttons match the prompter; saved layouts stay intact" ],
		[ "Connections > MCP, AI, and API", "Configure MCP opens copyable setup for the active profile and a read-only connection check. Refresh the AI kit and reconnect for eight tools; recording keeps separate grants" ],
		[ "Debug > Status and recovery", "Inspect opened microphone/processing, listening, recent command words/results and OBS state. Clear recent words when finished; persistent tracing remains opt-in" ],
		[ "Connections > Apps and add-ons", "Install, repair or remove the offline speech model and AI kit; check Node.js for AI commands" ],
		[ "Getting started > Restore defaults", "Reset preferences and pairings only after confirmation; scripts, recordings and installed add-ons are retained" ]
	] ) ] } );
	if ( voiceHelpTabs( settings ).length ) tabs.push( { label: "Voice", sections: voiceHelpTabs( settings ).flatMap( t => t.sections ) } );
	return tabs;
}

// One bounded page at a time, with roving keyboard focus and explicit panels.
export function renderHelpTabs( container, tabs, prefix ) {
	const selected = Math.max( 0, tabs.findIndex( t => t.label === container.dataset.selectedTab ) );
	container.replaceChildren();
	const nav = document.createElement( "div" );
	nav.className = "help-tabs";
	nav.setAttribute( "role", "tablist" );
	nav.setAttribute( "aria-label", "Help topics" );
	const pages = document.createElement( "div" );
	pages.className = "help-pages";
	const buttons = [];
	const panels = [];
	function choose( index, focus = false ) {
		container.dataset.selectedTab = tabs[index].label;
		buttons.forEach( ( b, i ) => {
			b.setAttribute( "aria-selected", String( i === index ) );
			b.tabIndex = i === index ? 0 : -1;
			panels[i].hidden = i !== index;
		} );
		if ( focus ) buttons[index].focus();
	}
	tabs.forEach( ( tab, index ) => {
		const button = document.createElement( "button" );
		button.type = "button";
		button.id = `${ prefix }-tab-${ index }`;
		button.textContent = tab.label;
		button.setAttribute( "role", "tab" );
		button.setAttribute( "aria-controls", `${ prefix }-page-${ index }` );
		const panel = document.createElement( "div" );
		panel.id = `${ prefix }-page-${ index }`;
		panel.className = "help-page";
		panel.setAttribute( "role", "tabpanel" );
		panel.setAttribute( "aria-labelledby", button.id );
		panel.tabIndex = 0;
		for ( const group of tab.sections ) {
			const wrap = document.createElement( "section" );
			wrap.className = "help-section";
			const heading = document.createElement( "h5" );
			heading.textContent = group.section;
			const dl = document.createElement( "dl" );
			for ( const [ combos, description ] of group.keys ) {
				const dt = document.createElement( "dt" );
				for ( const combo of combos ) {
					const key = document.createElement( "kbd" );
					key.textContent = combo;
					dt.append( key, " " );
				}
				const dd = document.createElement( "dd" );
				dd.textContent = description;
				dl.append( dt, dd );
			}
			wrap.append( heading, dl );
			panel.append( wrap );
		}
		button.addEventListener( "click", () => choose( index ) );
		button.addEventListener( "keydown", ( event ) => {
			const next = event.key === "ArrowRight" ? ( index + 1 ) % tabs.length : event.key === "ArrowLeft" ? ( index + tabs.length - 1 ) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
			if ( next !== null ) {
				event.preventDefault();
				event.stopPropagation();
				choose( next, true );
			}
		} );
		buttons.push( button );
		panels.push( panel );
		nav.append( button );
		pages.append( panel );
	} );
	container.append( nav, pages );
	choose( selected );
}
