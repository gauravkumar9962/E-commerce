import MyListModel from "../models/myList.model.js";

//add to my list
export const addToMyListController = async (request, response) => {
    try {
        const userId = request.userId; //middleware
        const {
            productId,
            productTitle,
            image,
            rating,
            price,
            oldPrice,
            brand,
            discount
        } = request.body;

        const item = await MyListModel.findOne({
            userId: userId,
            productId: productId
        })

        if (item) {
            return response.status(400).json({
                message: "Item already in my list"
            })
        }

        const myList = new MyListModel({
            productId,
            productTitle,
            image,
            rating,
            price,
            oldPrice,
            brand,
            discount,
            userId
        })

        const save = await myList.save();

        return response.status(200).json({
            error: false,
            success: true,
            message: "The product added successfully"
        })

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//delete to my list
export const deleteToMyListController = async (request, response) => {
    try {
        const myListItem = await MyListModel.findById(request.params.id);

        if (!myListItem) {
            return response.status(404).json({
                message: "Item is not find",
                error: true,
                success: false
            })
        }

        const deletedItem = await MyListModel.findByIdAndDelete(request.params.id);

        if (!deletedItem) {
            return response.status(404)({
                message: "Item not deleted",
                error: true,
                success: false
            });
        }

        return response.status(200).json({
            message: "Item removed successfully",
            error: false,
            success: true
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//get my list
export const getMyListController = async (request, response) => {
    try {
        const userId = request.userId; //middleware

        const myListItems = await MyListModel.find({
            userId: userId
        });

        return response.status(200).json({
            error: false,
            success: true,
            data: myListItems
        })
    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}