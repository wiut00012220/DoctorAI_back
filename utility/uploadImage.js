const bucket = require("../config/firebase");

const uploadImage = (file) => {
  return new Promise((resolve, reject) => {
    const fileName = `users/${Date.now()}-${file.originalname}`;

    const fileUpload = bucket.file(fileName);

    const stream = fileUpload.createWriteStream({
      metadata: {
        contentType: file.mimetype,
      },
    });

    stream.on("error", reject);

    stream.on("finish", async () => {
      await fileUpload.makePublic();

      const url = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
      resolve(url);
    });

    stream.end(file.buffer);
  });
};

module.exports = uploadImage;
