import * as provinceModel from '../models/provinceModel.js';
import * as locationModel from '../models/locationModel.js';
import * as tagModel from '../models/tagModel.js';

export const provinces = async (req,res)=>{
  const { limit=10, offset=0 } = req.query;
  const data = await provinceModel.listProvinces(+limit,+offset);
  res.json(data);
};

export const locations = async (req,res)=>{
  const { limit=10, offset=0, provinceId } = req.query;
  const data = await locationModel.listLocations({ limit:+limit, offset:+offset, provinceId });
  res.json(data);
};

export const tags = async (_req,res)=>{
  res.json({ collection: await tagModel.listTags() });
};
