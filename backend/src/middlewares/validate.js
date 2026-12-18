import AppError from "../utils/AppError.js";

export default function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(
        new AppError(
          422,
          "Request validation failed",
          result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        ),
      );
    }

    req.validated ??= {};
    req.validated[source] = result.data;
    return next();
  };
}
