export const requestPost = (url: string, data?: any, options?: any) =>
  fetch(url, {
    method: 'POST',
    mode: 'cors',
    cache: 'no-cache',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    ...options,
    body: JSON.stringify(data),
  }).then((res) => res.json());

export const requestGet = (url: string, options?: any) =>
  fetch(url, {
    method: 'GET',
    mode: 'cors',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    cache: 'no-cache',
    ...options,
  }).then((res) => res.json());

export const upload = (url: string, data?: any) =>
  fetch(url, {
    method: 'POST',
    body: data,
  }).then((res) => res.json());
