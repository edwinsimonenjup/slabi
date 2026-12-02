import vine from "@vinejs/vine";
import type { NextFunction, Request, Response } from "express";
import { BadRequestError } from "../../error/app-error";

export const weatherValidator = vine.create({
	location: vine.string().trim().minLength(1),
});

export type WaterLevelQuery = {
	station: string;
};

const waterLevelQuerySchema = vine.compile(
	vine.object({
		station: vine
			.string()
			.trim()
			.transform((value) => value.replace(/^["']|["']$/g, ""))
	}),
);

export async function validateGetWaterLevel(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	try {
		res.locals.query = await waterLevelQuerySchema.validate(req.query);
		next();
	} catch (error) {

		next(new BadRequestError("Validation failed " + error))

		next(error);
	}
}