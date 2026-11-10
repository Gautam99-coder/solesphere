
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    phone: { type: String, trim: true, default: "" },

    isEmailVerified: { type: Boolean, default: true },

    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  if (this.$locals.passwordAlreadyHashed) {
    this.$locals.passwordAlreadyHashed = false;
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

// Compare entered password with stored hash
userSchema.methods.comparePassword = async function (
  enteredPassword
) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.statics.createWithPasswordHash = async function ({ name, email, passwordHash, phone = "" }) {
  const user = new this({ name, email, phone, password: passwordHash, isEmailVerified: true });
  user.$locals.passwordAlreadyHashed = true;
  await user.save();
  return user;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
