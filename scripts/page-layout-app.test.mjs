// Real layout/input regression with a disposable profile and no media devices.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const root = process.cwd(), require = createRequire( path.join( root, "package.json" ) ), port = 9379;
assert.equal( await fetch( `http://127.0.0.1:${ port }/json/version` ).then( () => true ).catch( () => false ), false, "Use an isolated test port" );
const profile = await fs.mkdtemp( path.join( os.tmpdir(), "sightline-page-layout-" ) );
const artifacts = path.resolve( process.env.SIGHTLINE_TEST_ARTIFACTS ?? path.join( profile, "screenshots" ) );
await fs.mkdir( artifacts, { recursive: true } );
const script = path.join( profile, "page-check.md" );
await fs.writeFile( script, `{mode: notes}

# Short page

<!-- Private preparation comment. -->

[smile]

Read this opening line.

[NEXT: Longer page]

# Longer page

## First talking point

${ "Each paragraph has room to end above the pacing controls. ".repeat( 4 ) }

[Coming next: Last page]

# Last page

One final sentence.
` );
await fs.writeFile( path.join( profile, "app-state.json" ), JSON.stringify( {
	width: 1440, height: 900, fontSize: 2.25, opacity: 1, recentFiles: [ script ],
	settings: { interfaceSettingsVersion: 1, readingAppearanceVersion: 1, controlsPinned: false, speechEnabled: false, microphoneEnabled: false, voiceCommands: "off", scrollMode: "steady", scratchAudio: false, takeLoudness: "off", countdown: 0, slate: "off", checkUpdates: false, obsEnabled: false, remoteControl: false, phoneRemote: false, streamDeck: false, hideFromCapture: false, padEnabled: false, marginTop: 0, marginBottom: 0, readingLine: 52, eyeLine: false, hudCues: true, directions: "dim" }
} ) );
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const child = spawn( process.env.SIGHTLINE_TEST_EXE ?? require( "electron" ), [ ...( process.env.SIGHTLINE_TEST_EXE ? [] : [ "." ] ), `--user-data-dir=${ profile }`, `--remote-debugging-port=${ port }`, "--disable-renderer-backgrounding", "--disable-features=CalculateNativeWinOcclusion" ], { cwd: root, env, windowsHide: true, stdio: [ "ignore", "ignore", "pipe" ] } );
let stderr = "", socket;
const pause = ms => new Promise( resolve => setTimeout( resolve, ms ) );
child.stderr.on( "data", value => stderr += value );
const measurements = [], errors = [];
try {
	let target;
	for ( let n = 0; n < 300 && !target; n++ ) {
		target = ( await fetch( `http://127.0.0.1:${ port }/json/list` ).then( r => r.json() ).catch( () => [] ) ).find( t => t.url.includes( "teleprompter.html" ) );
		if ( !target ) await pause( 100 );
	}
	assert.ok( target, stderr.slice( -1000 ) );
	socket = new WebSocket( target.webSocketDebuggerUrl );
	await new Promise( resolve => socket.addEventListener( "open", resolve ) );
	let sequence = 0;
	const pending = new Map();
	socket.addEventListener( "message", ( event ) => {
		const result = JSON.parse( event.data );
		if ( result.id ) pending.get( result.id )?.( result );
		if ( result.method === "Runtime.exceptionThrown" ) errors.push( result.params.exceptionDetails.exception?.description ?? result.params.exceptionDetails.text );
	} );
	const call = ( method, params = {} ) => new Promise( ( resolve, reject ) => {
		const id = ++sequence, timer = setTimeout( () => reject( Error( `Timed out: ${ method }` ) ), 15000 );
		pending.set( id, ( value ) => {
			clearTimeout( timer );
			pending.delete( id );
			value.error ? reject( Error( value.error.message ) ) : resolve( value.result );
		} );
		socket.send( JSON.stringify( { id, method, params } ) );
	} );
	const evaluate = async ( expression ) => {
		const result = await call( "Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true } );
		if ( result.exceptionDetails ) throw Error( result.exceptionDetails.exception?.description ?? result.exceptionDetails.text );
		return result.result.value;
	};
	await call( "Runtime.enable" );
	for ( let n = 0; n < 100 && !await evaluate( "document.body?.classList.contains('notes-pages')" ); n++ ) await pause( 50 );
	await call( "Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false } );
	await pause( 350 );
	const measure = () => evaluate( `(() => {
		const root = document.getElementById('md');
		const rect = el => el?.getBoundingClientRect();
		const current = [...root.querySelectorAll(':scope > .current-section')];
		const visible = el => rect(el)?.height > 0;
		const line = current.find(el => el.textContent.includes('Read this opening line.'));
		const range = document.createRange();
		if (line) range.selectNodeContents(line);
		const cues = [...root.querySelectorAll('.direction .dir-text')].filter(e => /^(?:\\[NEXT:|\\[Coming next:)/.test(e.textContent));
		return { title: current.find(e => e.tagName === 'H1')?.textContent,
			first: line ? range.getClientRects()[0]?.top : null,
			note: current.some(e => e.classList.contains('production-note') && visible(e)),
			visibleCues: cues.filter(visible).map(e => e.textContent),
			last: Math.max(...current.filter(e => e.textContent.trim() && visible(e)).map(e => rect(e).bottom)),
			hud: visible(document.getElementById('hud-delivery-cue')) ? document.getElementById('hud-delivery-cue').textContent : null,
			live: root.classList.contains('hud-reading'), scroll: scrollY, height: innerHeight,
			pacingTop: document.getElementById('pacing').getBoundingClientRect().top,
			inset: root.style.getPropertyValue('--page-inset'), padding: getComputedStyle(root).paddingTop,
			marker: document.getElementById('reading-marker').style.top };
	})()` );
	const click = async id => {
		await evaluate( `document.getElementById(${ JSON.stringify( id ) }).click()` );
		await pause( 230 );
	};
	const shot = async name => fs.writeFile( path.join( artifacts, name + ".png" ), Buffer.from( ( await call( "Page.captureScreenshot", { format: "png" } ) ).data, "base64" ) );
	const paused = await measure();
	assert.equal( paused.note, true );
	assert.deepEqual( paused.visibleCues, [ "[NEXT: Longer page]" ] );
	await click( "cb-play" );
	const live = await measure();
	assert.equal( live.live, true );
	assert.deepEqual( live.visibleCues, [ "[NEXT: Longer page]" ], "Keep the current page's next cue visible while live" );
	assert.equal( live.note, false, "Preparation comments still hide during delivery" );
	assert.match( live.hud, /smile/i, "The existing delivery HUD can still show a performance cue" );
	assert.ok( Math.abs( live.first - live.height * .52 ) < 2, JSON.stringify( { paused, live } ) );
	assert.ok( Math.abs( paused.first - paused.height * .52 ) < 2, JSON.stringify( paused ) );
	assert.equal( live.scroll, 0 );
	await shot( "page-sightline-live" );
	await call( "Emulation.setDeviceMetricsOverride", { width: 1024, height: 600, deviceScaleFactor: 1, mobile: false } );
	await click( "cb-page-next" );
	const compact = await measure();
	assert.equal( compact.title, "Longer page" );
	assert.deepEqual( compact.visibleCues, [ "[Coming next: Last page]" ] );
	assert.ok( compact.last <= compact.height - 10, JSON.stringify( compact ) );
	assert.ok( compact.last <= compact.pacingTop - 7, JSON.stringify( compact ) );
	assert.equal( compact.hud, null, "Navigation cues do not take over the HUD" );
	await shot( "page-compact-live" );
	await click( "cb-page-next" );
	assert.deepEqual( ( await measure() ).visibleCues, [], "No cue leaks from a previous page" );
	await click( "cb-page-previous" );
	await click( "cb-play" );
	await click( "cb-page-previous" );
	assert.equal( ( await measure() ).note, true, "Returning to review restores preparation comments" );
	await click( "cb-mode-scroll" );
	assert.equal( await evaluate( "document.getElementById('md').style.getPropertyValue('--page-inset')" ), "" );
	assert.deepEqual( errors, [] );
	measurements.push( { paused, live, compact } );
	await fs.writeFile( path.join( artifacts, "page-measurements.json" ), JSON.stringify( measurements, null, 2 ) );
	console.log( JSON.stringify( { pass: true, artifacts, checks: "Sightline alignment, live Next cues, compact fit, HUD, page boundaries and review" } ) );
} catch ( error ) {
	console.error( error, stderr.slice( -1000 ) );
	process.exitCode = 1;
} finally {
	socket?.close();
	await new Promise( ( resolve ) => {
		const stop = spawn( "taskkill", [ "/PID", String( child.pid ), "/T", "/F" ], { windowsHide: true, stdio: "ignore" } );
		stop.on( "exit", resolve );
		stop.on( "error", resolve );
	} );
}
