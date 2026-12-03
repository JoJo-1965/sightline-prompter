// node scripts/version.test.mjs
import assert from "node:assert/strict";
import { isNewer } from "../src/utils/version.js";
import { KOFI_SUPPORT_URL, sightlineUpdateUrl } from "../src/client/links.js";

assert.equal( isNewer( "1.0.3", "1.0.2" ), true );
assert.equal( isNewer( "v1.0.10", "1.0.9" ), true );
assert.equal( isNewer( "1.1.0", "1.0.99" ), true );
assert.equal( isNewer( "1.0.2", "1.0.2" ), false );
assert.equal( isNewer( "1.0.1", "1.0.2" ), false );
assert.equal( isNewer( "2.0.0-beta", "1.9.9" ), true );
assert.equal( isNewer( "", "1.0.2" ), false );
assert.equal( isNewer( "1.1.0", "1.1.0-rc.1" ), true );
assert.equal( isNewer( "1.1.0-rc.1", "1.1.0" ), false );
assert.equal( isNewer( "1.1.0-rc.10", "1.1.0-rc.2" ), true );
assert.equal( isNewer( "v1.1.0-rc.1+build.2", "1.0.7-rc.14" ), true );
assert.equal( isNewer( "1.1.0-rc.1", "1.1.0-rc.1" ), false );
assert.equal( isNewer( "1.1.0-rc.1", "1.1.0-rc" ), true );
assert.equal( isNewer( "1.0.6", "1.1.0-rc.1" ), false );
assert.equal( isNewer( "unknown", "1.1.0-rc.1" ), false );

const startupLink = new URL( sightlineUpdateUrl( "2.0.0", true ) );
assert.equal( startupLink.origin + startupLink.pathname, "https://joannelockwood.co.uk/sightline/" );
assert.deepEqual( Object.fromEntries( startupLink.searchParams ), {
	utm_source: "sightline_app",
	utm_medium: "in_app",
	utm_campaign: "sightline_release_2.0.0",
	utm_content: "startup_notice"
} );
const settingsLink = new URL( sightlineUpdateUrl( "2.0.1", false ) );
assert.equal( settingsLink.searchParams.get( "utm_campaign" ), "sightline_release_2.0.1" );
assert.equal( settingsLink.searchParams.get( "utm_content" ), "settings_check" );

const supportLink = new URL( KOFI_SUPPORT_URL );
assert.equal( supportLink.origin + supportLink.pathname, "https://ko-fi.com/joannelockwood" );
assert.deepEqual( Object.fromEntries( supportLink.searchParams ), {
	utm_source: "sightline_app",
	utm_medium: "in_app",
	utm_campaign: "sightline_support"
} );
console.log( "version tests pass" );
