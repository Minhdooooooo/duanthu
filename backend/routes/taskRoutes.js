import express from "express";
import Task from "../models/task.js";
import authMiddleware from "../middleswares/authMiddleware.js";

const taskRouter = express.Router();

// Lấy tất cả task của user
taskRouter.get("/", authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi lấy danh sách công việc" });
  }
});

// Lấy task theo ID
taskRouter.get("/:id", authMiddleware, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ message: "Không tìm thấy công việc" });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi lấy công việc" });
  }
});

// Thêm task mới
taskRouter.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;
    
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Tiêu đề công việc không được để trống" });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : "",
      dueDate: dueDate || null,
      userId: req.user.id
    });
    
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi tạo công việc mới" });
  }
});

// Cập nhật task
taskRouter.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;
    
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ message: "Không tìm thấy công việc" });
    }

    // Cập nhật các trường được cung cấp
    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description ? description.trim() : "";
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate;

    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi cập nhật công việc" });
  }
});

// Xóa task
taskRouter.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    
    if (!task) {
      return res.status(404).json({ message: "Không tìm thấy công việc" });
    }
    
    res.json({ message: "Xóa công việc thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi xóa công việc" });
  }
});

export default taskRouter;
