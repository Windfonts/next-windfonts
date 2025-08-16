export function cssLoader(src: string) {
  if (typeof window === 'undefined') {
    return;
  }
  const style = document.createElement('link');
  style.setAttribute('href', src);
  style.rel = 'stylesheet';
  style.type = 'text/css';
  style.crossOrigin = 'anonymous';
  const head = document.getElementsByTagName('head')[0] || document.body;
  let needAdd = true;
  head.childNodes.forEach((node) => {
    if (node.nodeName === 'LINK') {
      // @ts-ignore
      if (node.getAttribute('href') === src) {
        needAdd = false;
      }
    }
  });
  needAdd && head.appendChild(style);
}

export function removeCssLoader(src: string) {
  if (typeof window === 'undefined') {
    return;
  }
  const head = document.getElementsByTagName('head')[0] || document.body;
  head.childNodes.forEach((node) => {
    // @ts-ignore
    if (node.nodeName === 'LINK' && node.getAttribute('href') === src) {
      head.removeChild(node);
    }
  });
}
