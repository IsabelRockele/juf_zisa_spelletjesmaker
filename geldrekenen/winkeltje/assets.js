// Set only after the actual free Cloudflare Pages deployment has been verified.
const publishedAssetBase = 'https://zisa-geldprenten.pages.dev/winkeltje-v1/';
const local = ['localhost','127.0.0.1','[::1]'].includes(globalThis.location?.hostname);
export const assetBase = publishedAssetBase || (local ? location.origin+'/__winkel-assets/' : '');
if (!assetBase) throw new Error('De nieuwe winkelprenten staan nog niet online.');
