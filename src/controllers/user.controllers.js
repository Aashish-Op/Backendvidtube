import { asyncHandler } from "../utils/asyncHandler.js"
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/user.model.js"
import {uploadOnCloudinary,deleteFromCloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"



const genrateAccessAndRefreshToken = async (userId) => {
    try {
        const user = User.findById(userId)
    
        // small check for user existence
    
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
    
    
        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})
        return {accessToken, refreshToken}
    } catch (error) {
        throw new ApiError(500, "Something went wrong while genrating access and refresh token");
        
    }
}


const registerUser = asyncHandler(async (req,res) => {
    const { fullname, email, username, password} = req.body

    //validation

    // can inject validation for all different field like diffrent form validation kind of for pass and all
    if(
        [fullname,username, email, password].some((field) => field?.trim() ==="")
    ){
        throw new ApiError(400, "All fields are required")
    }

    const existedUser = await User.findOne({
        $or: [{username}, {email}]
    })

    if (existedUser){
        throw new ApiError(409, "User already exist please login")
    }


    console.warn(req.files)
    const avatarLocalPath = req.files?.avatar?.[0]?.path
    const coverLocalPath = req.files?.CoverImage?.[0]?.path

    if(!avatarLocalPath){
        throw new ApiError(400, "Avatar file is missing")
    }
    
    // const avatar = await uploadOnCloudinary(avatarLocalPath)
    
    // let coverImage =""
    // if(coverLocalPath){
    //     const coverImage = await uploadOnCloudinary(coverImage)
    // }

    let avatar;
    try {
        avatar = await uploadOnCloudinary(avatarLocalPath)
        console.log("Uploaded avatar", avatar)


    } catch (error) {
        console.log("Error uploading avatar", error)
        throw new ApiError(500, "failed to upload avatar")
        
    }

    let CoverImage;
    try {
        CoverImage = await uploadOnCloudinary(coverLocalPath)
        console.log("Uploaded coverImage", CoverImage)
    } catch (error) {
        console.log("Error uploading coverImage", error)
        throw new ApiError(500, "failed to upload CoverImage")
        
    }


    try {
        const user = await User.create({
            fullname,
            avatar: avatar.url,
            CoverImage: CoverImage?.url || "",
            email,
            password,
            username: username.toLowerCase()
        })  
    
        const createdUser = await User.findById(user._id).select(
            "-password -refreshToken"
        )
    
        if (!createdUser) {
            throw new ApiError(500, "Something went wrong")
            
        }
    
        return res
            .status(201)
            .json( new ApiResponse(200, createdUser, "User register successfully"))
    
    } catch (error) {

        console.log("User creation is failed")

        if(avatar){
            await deleteFromCloudinary(avatar.public_id)
        }
        if (CoverImage){
            await deleteFromCloudinary(CoverImage.public_id)
        }

        throw new ApiError(500, "Something went wrong and images are deleted")

    }
})



const loginUser = asyncHandler(async (req, res )=>{

    // get data fropopm body

    const {email, username, password } = req.body


    //validation
    if(!email){
        throw new ApiError(400,"Email is required")
        
    }
    const user = await User.findOne({
        $or: [{username},{email}]
    })

    if(!user){
        throw new ApiError(404, "User not found");
        
    }
    
    const isPasswordValid = await user.isPasswordCorrect(password)


    //validate password
    if (!isPasswordValid) {
        throw new ApiError(401,"Invalid credentials");
    }

    const {accessToken, refreshToken} = await genrateAccessAndRefreshToken(user._id)


    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(
        200,
        {user: loggedInUser, accessToken, refreshToken},
         "User logged in Successfully"
        ))

}) 

const logoutuser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        // need to come back todo 
        req.user._id,
        {
            $set: {
                refreshToken: undefined,
            }
        },
        {new: true}
    )

    const options = {
        httpOnly : true,
        secure: process.env.NODE_ENV === "production",
    }

    return res
    .status(200)
    .clearCokie("accessToken",options)
    .clearCokie("refreshToken",options)
    .json( new ApiResponse(200, {}, "User logged out successfully"))
})

const refreshAccessToken = asyncHandler(async (req, res) =>
{
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh Token is required ");
    }

    try {
       const decodedToken =  jwt.verify(
            incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET
        )

     const user =   await User.findById(decodedToken?._id)
   
     if (!user) {
        throw new ApiError(401, "Invalid refresh Token");
        
     }
     if(incomingRefreshToken !== user?.refreshToken) {
        throw new ApiError(401, "Invalid refresh Token");
        
     }

     const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
     }

    const {accessToken, refreshToken: newRefreshToken} = await genrateAccessAndRefreshToken(user._id)
   

    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", newRefreshToken, options)
    .json(
        new ApiResponse(
            200, {accessToken, refreshToken: newRefreshToken},
            "Access token refreshed Successfully"
        )
    );
   
    } catch (error) {
        throw new ApiError(500,"something went wrong while refreshing accesstoken");
        
    }
})


const changeCurrentPassword = asyncHandler(async(req,res)=>{})


export {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutuser
}