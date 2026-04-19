function asyncMapCallback(array, iteratee, callback) {
  const results = new Array(array.length);
  let completed = 0;
  let hasError = false;

  if (array.length === 0) {
    callback(null, []);
    return;
  }

  array.forEach((item, index) => {
    iteratee(item, index, (err, result) => {
      if (hasError) return;

      if (err) {
        hasError = true;
        callback(err);
        return;
      }

      results[index] = result;
      completed++;

      if (completed === array.length) {
        callback(null, results);
      }
    });
  });
}

function asyncMapPromise(array, iteratee) {
  return new Promise((resolve, reject) => {
    const results = new Array(array.length);
    let completed = 0;

    if (array.length === 0) {
      resolve([]);
      return;
    }

    array.forEach((item, index) => {
      iteratee(item, index)
        .then(result => {
          results[index] = result;
          completed++;
          if (completed === array.length) {
            resolve(results);
          }
        })
        .catch(reject);
    });
  });
}


async function asyncMapAwait(array, iteratee) {
  const results = [];
  for (let i = 0; i < array.length; i++) {
    const result = await iteratee(array[i], i);
    results.push(result);
  }
  return results;
}

function asyncMapAbortable(array, iteratee, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const results = new Array(array.length);
    let completed = 0;

    if (array.length === 0) {
      resolve([]);
      return;
    }

    signal?.addEventListener("abort", () => {
      reject(new DOMException("Aborted", "AbortError"));
    });

    array.forEach((item, index) => {
      if (signal?.aborted) return;

      iteratee(item, index, signal)
        .then(result => {
          if (signal?.aborted) return;
          results[index] = result;
          completed++;
          if (completed === array.length) {
            resolve(results);
          }
        })
        .catch(reject);
    });
  });
}

asyncMapCallback([1, 2, 3], (item, index, cb) => {
  setTimeout(() => cb(null, item * 2), 100);
}, (err, results) => {
  console.log(results);
});

asyncMapPromise([1, 2, 3], (item) => {
  return new Promise(resolve => setTimeout(() => resolve(item * 2), 100));
}).then(results => console.log(results));

asyncMapAwait([1, 2, 3], (item) => {
  return new Promise(resolve => setTimeout(() => resolve(item * 2), 100));
}).then(results => console.log(results));

const controller = new AbortController();
asyncMapAbortable([1, 2, 3], (item) => {
  return new Promise(resolve => setTimeout(() => resolve(item * 2), 100));
}, controller.signal).then(results => console.log(results)).catch(err => console.log(err.message));

controller.abort();