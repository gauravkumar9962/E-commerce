import cartProductModel from "../models/cartproduct.model.js";
import UserModel from "../models/user.model.js";

//add to cart
export const addToCartItemController = async (request, response) => {
    try {
        const userId = request.userId;
        const { productId } = request.body;

        if (!productId) {
            return response.status(402).json({
                message: "Provide productId",
                error: true,
                success: false
            })
        }

        const checkItemCart = await cartProductModel.findOne({
            userId: userId,
            product: productId
        })

        if (checkItemCart) {
            return response.status(400).json({
                message: "Item already in cart"
            })
        }

        const cartItem = new cartProductModel({
            quantity: 1,
            userId: userId,
            productId: productId
        })

        const save = await cartItem.save()

        const updateCartUser = await UserModel.updateOne({ _id: userId }, {
            $push: {
                shopping_cart: productId
            }
        })

        return response.status(200).json({
            data: save,
            message: "Item add successfully",
            error: false,
            success: true
        })

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//get cart items
export const getCartItemController = async (request, response) => {
    try {
        const userId = request.userId;

        const cartItem = await cartProductModel.find({
            userId: userId
        }).populate('productId')

        return response.status(200).json({
            data: cartItem,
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

//update cart items
export const updateCartItemController = async (request, response) => {
    try {
        const userId = request.userId
        const { _id, qty } = request.body
        if (!_id || !qty) {
            return response.status(400).json({
                message: "Provide _id, qty"
            })
        }

        const updateCartItem = await cartProductModel.updateOne({
            _id: _id,
            userId: userId
        },
            {
                quantity: qty
            }
        );

        return response.status(200).json({
            message: "Update cart",
            error: false,
            success: true,
            data: updateCartItem
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}

//delete cart items
export const deleteCartItemController = async (request, response) => {
    try {
        const userId = request.userId
        const { _id, productId } = request.body

        if (!_id) {
            return response.status(400).json({
                message: "Provide _id",
                error: true,
                success: false
            })
        }

        const deleteCartItem = await cartProductModel.deleteOne({
            _id: _id,
            userId: userId
        })

        if (!deleteCartItem) {
            return response.status(404).json({
                message: "The product in cart not found",
                error: true,
                success: false
            })
        }

        const user = await  UserModel.findOne({
            _id : userId
        })

        const cartItems = user?.shopping_cart;

        const updatedUserCart = [...cartItems.slice(0, cartItems.indexOf(productId)), ...cartItems.slice(cartItems.indexOf(productId) + 1)]

        user.shopping_cart = updatedUserCart;

        await user.save();

        return response.status(200).json({
            message: "Item reomved",
            error: false,
            success: true,
            data: deleteCartItem
        })

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}