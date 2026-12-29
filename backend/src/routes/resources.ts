import { Router } from "express";
import { Resource } from "../models/Resource";
import { withAvailability } from "../services/availabilityService";
import { AppError } from "../utils/AppError";
import { objectId, resourceQuerySchema } from "../utils/validation";

export const resourcesRouter = Router();

resourcesRouter.get("/", async (req, res) => {
  const { page, limit, q } = resourceQuerySchema.parse(req.query);

  // Escaped so that user input is matched literally, not as a regular expression
  const search = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const filter = q
    ? { $or: [{ name: search }, { description: search }, { location: search }, { amenities: search }] }
    : {};

  const [resources, total] = await Promise.all([
    Resource.find(filter)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Resource.countDocuments(filter),
  ]);

  res.json({
    data: await withAvailability(resources),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

resourcesRouter.get("/:id", async (req, res) => {
  const id = objectId.safeParse(req.params.id);
  const resource = id.success ? await Resource.findById(id.data) : null;
  if (!resource) throw new AppError(404, "NOT_FOUND", "Study room not found.");

  const [data] = await withAvailability([resource]);
  res.json({ data });
});
