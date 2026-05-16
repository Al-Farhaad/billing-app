import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "staff"], default: "admin", index: true },
    businessName: { type: String, trim: true },
    businessAddress: { type: String, trim: true },
    businessPhone: { type: String, trim: true },
    businessLogo: { type: String },
  },
  { timestamps: true },
);

export type IUser = InferSchemaType<typeof UserSchema> & { _id: string };

const User = (models.User as Model<IUser>) || model<IUser>("User", UserSchema);

export default User;
