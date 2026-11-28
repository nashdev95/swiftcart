export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  // If validation fails
  if (!result.success) {
    // .flatten() gives us { fieldErrors: { email: ['invalid email'], password: [...] } }
    const formattedErrors = result.error.flatten().fieldErrors;

    return res.status(400).json({
      success: false,
      message: "Validation Failed",
      errors: formattedErrors,
    });
  }
  next();
};
