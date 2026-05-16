import { model, models, Schema, Types, type InferSchemaType, type Model } from "mongoose";

const InvoiceItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true, trim: true },
    productBrand: { type: String, trim: true },
    productSize: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
  },
  { _id: true },
);

const InvoiceSchema = new Schema(
  {
    invoiceNumber: { type: String, unique: true, index: true },
    shopkeeper: { type: Schema.Types.ObjectId, ref: "Shopkeeper", required: true, index: true },
    items: { type: [InvoiceItemSchema], default: [] },
    subtotal: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, default: 0, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    amountRemaining: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ["unpaid", "partial", "paid"], default: "unpaid", index: true },
    notes: { type: String, trim: true },
    deliveryDate: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true },
);

InvoiceSchema.index({ shopkeeper: 1, createdAt: -1 });
InvoiceSchema.index({ status: 1, createdAt: -1 });

InvoiceSchema.pre("save", async function calculateAndNumberInvoice() {
  this.items.forEach((item) => {
    item.totalPrice = Number(item.quantity || 0) * Number(item.unitPrice || 0);
  });

  this.subtotal = this.items.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);
  this.discount = Math.min(Number(this.discount || 0), this.subtotal);
  this.totalAmount = Math.max(this.subtotal - this.discount, 0);
  this.amountPaid = Math.min(Number(this.amountPaid || 0), this.totalAmount);
  this.amountRemaining = Math.max(this.totalAmount - this.amountPaid, 0);
  this.status =
    this.amountPaid <= 0 ? "unpaid" : this.amountPaid >= this.totalAmount ? "paid" : "partial";

  if (!this.invoiceNumber) {
    const year = new Date().getFullYear();
    const prefix = `MD-${year}-`;
    const lastInvoice = await (this.constructor as Model<IInvoice>)
      .findOne({ invoiceNumber: new RegExp(`^${prefix}`) })
      .sort({ invoiceNumber: -1 })
      .select("invoiceNumber")
      .lean<{ invoiceNumber?: string }>();

    const lastNumber = lastInvoice?.invoiceNumber
      ? Number(lastInvoice.invoiceNumber.split("-").pop() ?? 0)
      : 0;
    this.invoiceNumber = `${prefix}${String(lastNumber + 1).padStart(4, "0")}`;
  }
});

export type IInvoice = InferSchemaType<typeof InvoiceSchema> & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const Invoice = (models.Invoice as Model<IInvoice>) || model<IInvoice>("Invoice", InvoiceSchema);

export default Invoice;
