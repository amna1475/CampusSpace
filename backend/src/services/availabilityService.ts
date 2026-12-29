import { ACTIVE_STATUSES, Booking } from "../models/Booking";
import type { ResourceDocument } from "../models/Resource";
import { toResource } from "../utils/serializers";

/** Adds `available`: false while a pending or confirmed booking covers the current time. */
export async function withAvailability(resources: ResourceDocument[]) {
  const now = new Date();
  const busyIds = await Booking.distinct("resourceId", {
    resourceId: { $in: resources.map(({ _id }) => _id) },
    status: { $in: ACTIVE_STATUSES },
    startTime: { $lte: now },
    endTime: { $gt: now },
  });
  const busy = new Set(busyIds.map(String));

  return resources.map((resource) => ({
    ...toResource(resource),
    available: !busy.has(resource.id),
  }));
}
