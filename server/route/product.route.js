import { Router } from 'express';
import auth from '../middlewares/auth.js';
import upload from '../middlewares/multer.js';
import { createProduct, getAllFeaturedProduct, getAllProduct, getAllProductByCatId, getAllProductByCatName, getAllProductByPrice, getAllProductByRating, getAllProductBySubCatId, getAllProductBySubCatName, getAllProductByThirdLevelCat, getAllProductByThirdLevelCatName, getAllProductCount, uploadImages } from '../controllers/product.controller.js'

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

export default productRouter;