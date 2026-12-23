import Category from "../models/Category.js";

const createSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Get All Categories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true,
    }).sort({ name: 1 });

    res.status(200).json({
      count: categories.length,
      categories,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch categories.",
      error: error.message,
    });
  }
};

// Get Single Category
export const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    res.status(200).json({
      category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch category.",
      error: error.message,
    });
  }
};

// Add Category
export const addCategory = async (req, res) => {
  try {
    console.log("Category name:", req.body.name);
    console.log("Uploaded file:", req.file);
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Category name is required.",
      });
    }

    const existingCategory = await Category.findOne({
      name: name.trim(),
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Category already exists.",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      slug: `${createSlug(name)}-${Date.now()}`,
      description,
      image: req.file
        ? `/uploads/products/${req.file.filename}`
        : req.body.image || "",
    });

    res.status(201).json({
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to create category.",
      error: error.message,
    });
  }
};

// Update Category
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    const { name, description, isActive } = req.body;

    if (name) {
      category.name = name.trim();
      category.slug = `${createSlug(name)}-${Date.now()}`;
    }

    if (description !== undefined) {
      category.description = description;
    }

    if (isActive !== undefined) {
      category.isActive = isActive === true || isActive === "true";
    }

    if (req.file) {
      category.image = `/uploads/products/${req.file.filename}`;
    } else if (req.body.image !== undefined) {
      category.image = req.body.image;
    }

    await category.save();

    res.status(200).json({
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update category.",
      error: error.message,
    });
  }
};

// Delete Category
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found.",
      });
    }

    category.isActive = false;

    await category.save();

    res.status(200).json({
      message: "Category deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to delete category.",
      error: error.message,
    });
  }
};