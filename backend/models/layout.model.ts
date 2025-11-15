import mongoose, { Document, Model, Schema } from "mongoose"
interface FaqItem extends Document {
    question: string,
    answer: string
}
interface Category extends Document {
    title: string,
}
interface BannerImage extends Document {
    public_id: string,
    url: string,
}
interface Layout extends Document {
    type: string,
    faqs: FaqItem[],
    categories: Category[],
    banner: {
        image: BannerImage,
        title: string,
        subTitle: string,
    }
}

const faqSchema = new Schema<FaqItem>({
    question: { type: String },
    answer: { type: String },
})
const categorySchema = new Schema<Category>({
    title: { type: String },
})
const bannerImageSchema = new Schema<BannerImage>({
    url: { type: String },
    public_id: { type: String },
})
const layoutSchema = new Schema<Layout>({
    type: { type: String },
    faqs: [faqSchema],
    categories: [categorySchema],
    banner: {
        image: bannerImageSchema,
        title: { type: String },
        subTitle: { type: String },
    }
})
const LayoutModel:Model<Layout> = mongoose.model("Layout",layoutSchema);
export default LayoutModel