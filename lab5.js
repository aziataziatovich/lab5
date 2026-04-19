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