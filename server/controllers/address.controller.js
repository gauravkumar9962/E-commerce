import AddressModel from "../models/address.model.js";
import UserModel from "../models/user.model.js";

//add address
export const addAddressController = async (request, response) => {
    try {
        const { address_line1, city, state, pincode, country, mobile, status, selected } = request.body;

        const userId = request.userId;

        if (!address_line1 || !city || !state || !pincode || !country || !mobile || !status || !userId) {
            return response.status(500).json({
                message: "Please Provide all fields",
                error: true,
                success: false
            });
        }

        const address = new AddressModel({
            address_line1, city, state, pincode, country, mobile, status, userId, selected
        })

        const saveAddress = await address.save();

        const updateCartUser = await UserModel.updateOne({ _id: userId }, {
            $push: {
                address_details: saveAddress?._id
            }
        })

        return response.status(200).json({
            data: saveAddress,
            message: "Address Add Successfully",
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

//get address
export const getAddressController = async (request, response) => {
    try {
        const address = await AddressModel.find({userId: request?.query?.userId});

        if (!address){
            return response.status(404).json({
            message: "Address not found",
            error: true,
            success: false
        });
        }

        return response.status(200).json({
            error: false,
            success: true,
            address: address,
        });

    } catch (error) {
        return response.status(500).json({
            message: error.message || error,
            error: true,
            success: false
        });
    }
}