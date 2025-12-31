import mongoose from "mongoose";
export const isInvalidObjectIds = (ids) => {
    const isInvalid = ids.filter((id) => !mongoose.Types.ObjectId.isValid(id));
    return isInvalid.length > 0;
};
//# sourceMappingURL=idvalidation.js.map