// Links used by both the main process (menus) and the page.

// Sightline is free; this is where people can say thanks (Help > Support
// Sightline, the About box, and the one-time note in teleprompter.js). It's
// Joanne's tip jar, a Stripe payment link shared by all her free tools: the
// utm tags tell her which one a tip came from.
export const SUPPORT_URL = "https://buy.stripe.com/4gMeVd5GLgmZdx9btV5ZC01?utm_source=sightline&utm_medium=app";
export const KOFI_SUPPORT_URL = "https://ko-fi.com/joannelockwood?utm_source=sightline_app&utm_medium=in_app&utm_campaign=sightline_support";

export function sightlineUpdateUrl( version, quiet ) {
	const url = new URL( "https://joannelockwood.co.uk/sightline/" );
	url.search = new URLSearchParams( {
		utm_source: "sightline_app",
		utm_medium: "in_app",
		utm_campaign: `sightline_release_${ version.toLowerCase() }`,
		utm_content: quiet ? "startup_notice" : "settings_check"
	} ).toString();
	return url.href;
}
