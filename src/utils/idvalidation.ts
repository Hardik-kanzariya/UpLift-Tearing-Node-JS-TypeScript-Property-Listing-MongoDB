import mongoose from "mongoose";

export const isInvalidObjectIds = (ids: string[]): boolean => {
    const isInvalid = ids.filter((id) => !mongoose.Types.ObjectId.isValid(id));
    return isInvalid.length > 0;
};