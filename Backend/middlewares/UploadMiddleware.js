import multer from "multer";
import path from "path";
import fs from "fs";

const uploadFolder = path.join(process.cwd(), "uploads", "products");            //Creates the complete path:
                                                                                   // Shopify/
                                                                                     //   Backend/
                                                                                        //   uploads/
                                                                                            //   products/

if (!fs.existsSync(uploadFolder)) 
  {
  fs.mkdirSync(uploadFolder, {   
    recursive: true,
  });
}





const storage = multer.diskStorage({


  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },                                                              //Multer's diskStorage() provides two functions:
                                                                 //   1. destination – decides the folder where the image will be stored.
                                                                  //  2. filename – decides the name of the image.

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    cb(null, uniqueName);
  },
});






const fileFilter = (req, file, cb) => {

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);         //accepts file
  } else {
    cb(new Error("Only JPG, JPEG, PNG, and WEBP images are allowed."));
  }
};






const upload = multer({
  storage,                //destination te filename
  fileFilter,              //true or false for accepting files
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;