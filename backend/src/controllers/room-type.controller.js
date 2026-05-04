import { catchAsync } from './../utils/catchAsync.js';
import * as roomTypeService from '../services/room-type.service.js'


export const getRoomTypes = catchAsync(async(req,res)=>{
    const data = await roomTypeService .getAllRoomTypes()
    res.status(200).json(data)
})

export const getRoomTypeById = catchAsync(async(req,res)=>{
    const data = await roomTypeService .getRoomTypesById(req.params.id)
    res.status(200).json(data)
})

export const createRoomType = catchAsync(async(req,res)=>{
    const newData = await roomTypeService.createRoomType(req.body)
    res.status(201).json(newData)
})

export const updateRoomType = catchAsync(async(req,res)=>{
    const newData = await roomTypeService.updateRoomType(req.params.id,req.body)
    res.status(200).json(newData)
})

export const softDeleteRoomType = catchAsync(async(req,res)=>{
    const newData = await roomTypeService.softDeleteRoomType(req.params.id)
    res.status(200).json(newData)
})