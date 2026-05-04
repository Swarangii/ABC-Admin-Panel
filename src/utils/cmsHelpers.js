export const getImageUrl = (path) => {
  if (!path) return "";

  if (path.startsWith("http")) return path;

  const base = import.meta.env.VITE_IMAGE_BASE_URL;

  let cleanPath = path
    .replace(/\\/g, "/")
    .replace(/\/+/g, "/");

  if (!cleanPath.includes("uploads")) {
    cleanPath = `uploads/images/${cleanPath}`;
  }

  return `${base}/${cleanPath}`;
};


const BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL;

export const fixImageUrls = (data) => {
  if (!data) return data;

  const isImage = (val) => {
    return (
      typeof val === "string" &&
      (val.endsWith(".png") ||
        val.endsWith(".jpg") ||
        val.endsWith(".jpeg") ||
        val.endsWith(".webp"))
    );
  };

  const fix = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map((item) => fix(item));
    }

    if (typeof obj === "object" && obj !== null) {
      const newObj = {};

      for (let key in obj) {
        const value = obj[key];

        if (isImage(value)) {
          // already full URL → skip
          if (value.startsWith("http")) {
            newObj[key] = value;
          } else {
            newObj[key] = `${BASE_URL}/uploads/images/${value}`;
          }
        } else {
          newObj[key] = fix(value);
        }
      }

      return newObj;
    }

    return obj;
  };

  return fix(data);
};

export const deepMerge = (defaultObj, backendObj) => {
  const result = { ...defaultObj };

  for (let key in backendObj) {
    if (
      backendObj[key] &&
      typeof backendObj[key] === "object" &&
      !Array.isArray(backendObj[key])
    ) {
      result[key] = deepMerge(defaultObj[key] || {}, backendObj[key]);
    } else {
      result[key] = backendObj[key];
    }
  }

  return result;
};