import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      unique: true,
    },

    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,        //low in stock
    },

    reservedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },

    lastRestockedAt: {
      type: Date,
      default: Date.now,        //last date when product was restocked by the admin
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },  //when mongoose converts the document to json it includes virtual prop
  }
);

inventorySchema.virtual("availableQuantity").get(function () {   //virtual property
  return Math.max(0, this.quantity - this.reservedQuantity);
});                             //it is not stored in db but can be displayed in react using the function
                                //called at anywhere in any file on a document

const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;