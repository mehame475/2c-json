function getValueByKeys(obj = {}, keys = []) {
  if (!Array.isArray(obj) && typeof obj != "object" && keys.length != 0) {
    throw new Error("obj is not object or array");
  }

  if (keys.length == 0) {
    return obj;
  }

  const key = keys.shift();

  // get by number
  if (!isNaN(Number(key)) && Array.isArray(obj)) {
    return getValueByKeys(obj[Number(key)], keys);
  }

  if (Object.keys(obj).includes(key)) {
    return getValueByKeys(obj[key], keys);
  }

  throw new Error("Keys is invalid, check wisely");
}

function updateValueByKeys(obj = {}, keys = [], updatedTo = undefined) {
  if ((obj === null || typeof obj !== 'object') && keys.length !== 0) {
    throw new Error('obj is not object or array');
  }

  if (keys.length === 0) return obj;

  const output = Array.isArray(obj) ? [...obj] : { ...obj };
  let current = output;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    const nextKey = keys[i + 1];

    if (current[key] !== null && typeof current[key] === 'object') {
      current[key] = Array.isArray(current[key]) ? [...current[key]] : { ...current[key] };
    } else {
      current[key] = typeof nextKey === 'number' ? [] : {};
    }

    current = current[key];
  }

  const lastKey = keys[keys.length - 1];
  current[lastKey] = updatedTo;

  return output;
}

function updateOrAddValueByKeys(obj = {}, keys = [], value = undefined, defaultKey = 'newKey') {
  if (obj === null || typeof obj !== 'object') {
    throw new Error('obj is not object or array');
  }

  const output = Array.isArray(obj) ? [...obj] : { ...obj };

  if (keys.length === 0) {
    output[defaultKey] = value;
    return output;
  }

  let current = output;
  let pathFound = true;

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const isLast = i === keys.length - 1;

    if (
      current !== null &&
      typeof current === 'object' &&
      Object.prototype.hasOwnProperty.call(current, key)
    ) {
      const targetVal = current[key];

      if (targetVal !== null && typeof targetVal === 'object') {
        current[key] = Array.isArray(targetVal) ? [...targetVal] : { ...targetVal };
        current = current[key];
      } else if (!isLast) {
        pathFound = false;
        break;
      }
    } else {
      pathFound = false;
      break;
    }
  }

  if (pathFound) {
    current[defaultKey] = value;
  } else {
    output[defaultKey] = value;
  }

  return output;
}

function deepUpdateByKey(obj, targetKey, updater) {
  if (Array.isArray(obj)) {
    return obj.map((item) => deepUpdateByKey(item, targetKey, updater));
  }

  if (obj !== null && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [
        key,
        key === targetKey
          ? typeof updater === "function"
            ? updater(value)
            : updater
          : deepUpdateByKey(value, targetKey, updater),
      ])
    );
  }

  return obj;
}

async function deepUpdateByKeyAsync(obj, targetKey, updater) {
  if (Array.isArray(obj)) {
    return Promise.all(
      obj.map((item) => deepUpdateByKeyAsync(item, targetKey, updater))
    );
  }

  if (obj !== null && typeof obj === "object") {
    const entries = await Promise.all(
      Object.entries(obj).map(async ([key, value]) => [
        key,
        key === targetKey
          ? typeof updater === "function"
            ? await updater(value)
            : updater
          : await deepUpdateByKeyAsync(value, targetKey, updater),
      ])
    );

    return Object.fromEntries(entries);
  }

  return obj;
}

module.exports = {
  getValueByKeys,
  updateValueByKeys,
  updateOrAddValueByKeys,
  deepUpdateByKey,
  deepUpdateByKeyAsync,
};
