// Share the deployed page without tracking parameters.
const x = document.querySelector('#x');
if (location.protocol.startsWith('http') && x.href.includes('/intent/tweet')) {
  const share = new URL(x.href);
  share.searchParams.set('url', location.origin + location.pathname);
  x.href = share.href;
}
