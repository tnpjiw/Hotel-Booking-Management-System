import { catchAsync } from "../utils/catchAsync.js";
import * as roomsService from "../services/rooms.service.js"

export const getRooms = catchAsync(async(req,res)=>{
    const data = await roomsService.getAllRooms()
    res.status(200).json(data)
})

export const getRoomById = catchAsync(async(req,res)=>{
    const data = await roomsService.getRoomById(req.params.id)
    res.status(200).json(data)
})

export const createRoom = catchAsync(async(req,res)=>{
    const newData = await roomsService.createRoom(req.body)
    res.status(201).json(newData)
})

export const updateRoom = catchAsync(async(req,res)=>{
    const newData = await roomsService.updateRoom(req.params.id,req.body)
    res.status(200).json(newData)
})

export const softDeleteRoom = catchAsync(async(req,res)=>{
    const newData = await roomsService.softDeleteRoom(req.params.id)
    res.status(200).json(newData)
})

