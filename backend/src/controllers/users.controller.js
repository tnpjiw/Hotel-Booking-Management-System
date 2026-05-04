import { catchAsync } from "../utils/catchAsync.js";
import * as userService from "../services/users.service.js";

export const getAllUsers = catchAsync(async(req,res) => {
    const data = await userService.getAllUsers()
    res.status(200).json(data)
})

export const getUserById = catchAsync(async(req,res) => {
    const data = await userService.getUserById(req.params.id, req.user)
    res.status(200).json(data)
})

export const registerUser = catchAsync(async(req,res) => {
    const newData = await userService.createUser(req.body, { publicRegistration: true })
    res.status(201).json(newData)
})

export const createUser = catchAsync(async(req,res) => {
    const newData = await userService.createUser(req.body, { actor: req.user })
    res.status(201).json(newData)
})

export const updateUser = catchAsync(async(req,res) => {
    const newData = await userService.updateUser(req.params.id, req.body, req.user)
    res.status(200).json(newData)
})

export const softDeleteUser = catchAsync(async(req,res) => {
    const data = await userService.softDeleteUser(req.params.id)
    res.status(200).json(data)
})
