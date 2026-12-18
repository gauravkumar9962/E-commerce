import { Router } from 'express';
import auth from '../middlewares/auth.js';
import upload from '../middlewares/multer.js';
import { createProduct, deleteProduct, getAllFeaturedProduct, getAllProduct, getAllProductByCatId, getAllProductByCatName, getAllProductByPrice, getAllProductByRating, getAllProductBySubCatId, getAllProductBySubCatName, getAllProductByThirdLevelCat, getAllProductByThirdLevelCatName, getAllProductCount, getProduct, removeImageFromCloudinary, updateProduct, uploadImages } from '../controllers/product.controller.js'

const productRouter = Router()

productRouter.post('/uploadImages', auth, upload.array('images'), uploadImages);
productRouter.post('/create', auth, createProduct);
productRouter.get('/getAllProduct', getAllProduct);
productRouter.get('/getAllProductByCatId/:id', getAllProductByCatId);
productRouter.get('/getAllProductByCatName', getAllProductByCatName);
productRouter.get('/getAllProductBySubCatId/:id', getAllProductBySubCatId);
productRouter.get('/getAllProductBySubCatName', getAllProductBySubCatName);
productRouter.get('/getAllProductByThirdLevelCat/:id', getAllProductByThirdLevelCat);
productRouter.get('/getAllProductByThirdLevelCatName', getAllProductByThirdLevelCatName);
productRouter.get('/getAllProductByPrice', getAllProductByPrice);
productRouter.get('/getAllProductByRating', getAllProductByRating);
productRouter.get('/getAllProductCount', getAllProductCount);
productRouter.get('/getAllFeaturedProduct', getAllFeaturedProduct);
productRouter.delete('/:id', deleteProduct);
productRouter.get('/:id', getProduct);
productRouter.delete('/deleteImage', auth, removeImageFromCloudinary);
productRouter.put('/updateProduct/:id', auth, updateProduct);

export default productRouter;