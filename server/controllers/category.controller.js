import categoryModel from '../models/category.model.js'
import { v2 as cloudinary } from 'cloudinary';
import { error } from 'console';
import fs from 'fs';

cloudinary.config({
    cloud_name: process.env.cloudinary_Config_Cloud_Name,
    api_key: process.env.cloudinary_Config_api_key,
    api_secret: process.env.cloudinary_Config_api_secret,
    secure: true,
});

//Image Upload
var imageArr = [];
export async function uploadImages(request, response) {
    try {
        imageArr = [];

        const image = request.files;

        const options = {
            use_filename: true,
            unique_filename: false,
            overwrite: false,
        };

        for (let i = 0; i < image?.length; i++) {

            const img = await cloudinary.uploader.upload(
                image[i].path,
                options,
                function (error, result) {
                    imageArr.push(result.secure_url);
                    fs.unlinkSync(`uploads/${request.files[i].filename}`);
                }
            );
        }

        return response.status(200).json({
            images: imageArr
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//create category
export async function createCategory(request, response) {
    try {
        console.log("images = ", imageArr);
        let category = new categoryModel({
            name: request.body.name,
            images: imageArr,
            parentId: request.body.parentId,
            parentCatName: request.body.parentCatName
        });

        if (!category) {
            return response.status(500).json({
                message: "Category not created",
                error: true,
                success: false
            })
        }

        category = await category.save();

        imageArr = [];

        return response.status(200).json({
            message: "Category created",
            error: false,
            success: true,
            category: category
        })
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//Get category
export async function getCategories(request, response) {
    try {
        const categories = await categoryModel.find();
        const categoryMap = {};

        categories.forEach(cat => {
            categoryMap[cat._id] = { ...cat._doc, children: [] };
        });

        const rootCategories = [];

        categories.forEach(cat => {
            if (cat.parentId) {
                categoryMap[cat.parentId].children.push(categoryMap[cat._id]);
            } else {
                rootCategories.push(categoryMap[cat._id]);
            }
        });

        return response.status(200).json({
            error: false,
            success: true,
            data: rootCategories
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//get category count
export async function getCategoriesCount(request, response) {
    try {
        const categoryCount = await categoryModel.countDocuments({ parentId: undefined });

        if (!categoryCount) {
            response.status(500).json({
                success: false,
                error: true
            });
        } else {
            response.send({
                categoryCount: categoryCount,
            });
        }
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//get sub category count
export async function getSubCategoriesCount(request, response) {
    try {
        const categories = await categoryModel.find();

        if (!categories) {
            response.status(500).json({
                success: false,
                error: true
            });
        } else {
            const subCatArr = [];
            for (let cat of categories) {
                if (cat.parentId !== undefined) {
                    subCatArr.push(cat);
                }
            }
            response.send({
                SubCategoryCount: subCatArr.length,
            })
        }
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}