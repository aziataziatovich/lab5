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