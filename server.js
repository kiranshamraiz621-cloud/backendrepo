require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const app = express();

const BOOKING_CONFIG = {
    openingTime: "09:00",
    closingTime: "20:00",
    slotMinutes: 60,
    closedDays: [0]
};

const DEFAULT_PROMOTIONS = [
    { title: "Summer Glow Facial", description: "20% OFF on selected facial services", discount_type: "percentage", discount_value: 20, discount: "20% OFF", category: "Facial", image: "glow-facial.jpg" },
    { title: "Hair Makeover Offer", description: "15% OFF on selected hair services", discount_type: "percentage", discount_value: 15, discount: "15% OFF", category: "Hair", image: "haircut.jpg" },
    { title: "Bridal Beauty Package", description: "Special pricing on bridal makeup services", discount_type: "fixed", discount_value: 2000, discount: "Save Rs 2,000", category: "Makeup", image: "engagement-makeup.jpg" },
    { title: "Nail Care Offer", description: "20% OFF on selected nail services", discount_type: "percentage", discount_value: 20, discount: "20% OFF", category: "Nails", image: "gel-manicure.jpg" },
    { title: "Spa Relaxation Offer", description: "15% OFF on selected spa services", discount_type: "percentage", discount_value: 15, discount: "15% OFF", category: "Spa", image: "salon-spa.jpg" },
    { title: "Weekend Beauty Deal", description: "Special weekend discount on selected services", discount_type: "percentage", discount_value: 10, discount: "10% OFF", category: "Other", image: "salon-spa.jpg" }
];

app.use(cors());
app.use(express.json());


// =====================================================
// DATABASE - MONGODB
// =====================================================

const fallbackDb = {
    users: [],
    customers: [],
    staff: [],
    services: [],
    staffAvailability: [],
    appointments: []
};

async function connectDatabase() {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        console.warn("MONGO_URI missing. Using fallback local auth data.");
        return;
    }

    try {
        await mongoose.connect(mongoUri);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.warn("MongoDB connection failed. Using fallback local auth data.");
        console.warn(error.message);
    }
}

function isDatabaseReady() {
    return mongoose.connection.readyState === 1;
}

function seedFallbackData() {
    if (fallbackDb.users.length > 0 || fallbackDb.services.length > 0) {
        return;
    }

    const demoPassword = bcrypt.hashSync("Demo123!", 10);
    const staffPassword = bcrypt.hashSync("Staff123!", 10);

    fallbackDb.users = [
        {
            _id: "admin-demo",
            name: "Aurelia Administrator",
            email: "admin@aurelia.local",
            password: demoPassword,
            phone: "03009990000",
            role: "admin"
        },
        {
            _id: "customer-demo",
            name: "Aurelia Customer",
            email: "customer@aurelia.local",
            password: demoPassword,
            phone: "03001112222",
            role: "customer"
        },
        {
            _id: "staff-demo",
            name: "Sara Khan",
            email: "sara.khan@aurelia.local",
            password: staffPassword,
            phone: "03001230001",
            role: "staff"
        }
    ];

    fallbackDb.customers = [
        { user_id: "customer-demo", address: null, date_of_birth: null }
    ];

    fallbackDb.staff = [
        { user_id: "staff-demo", specialization: "Hair", salary: 50000, status: "active" }
    ];

    const demoAppointmentDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const demoAppointmentDateString = demoAppointmentDate.toISOString().slice(0, 10);

    fallbackDb.appointments = [
        {
            _id: "apt-demo-1",
            customer_id: "customer-demo",
            staff_id: "staff-demo",
            service_id: "service-1",
            services: [
                {
                    service_id: "service-1",
                    name: "Haircut",
                    price: 1500,
                    duration: 45,
                    category: "Hair"
                }
            ],
            appointment_date: new Date(`${demoAppointmentDateString}T00:00:00`),
            start_time: "10:00",
            end_time: "10:45",
            total_amount: 1500,
            total_price: 1500,
            total_duration: 45,
            notes: "Demo appointment for verification.",
            status: "pending",
            discount: 0,
            payment_method: "online_payment",
            payment_status: "verification_pending",
            transaction_reference: "TXN-DEMO-1001",
            payment_screenshot: null,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ];

    fallbackDb.services = [
        {
            _id: "service-1",
            name: "Haircut",
            category: "Hair",
            description: "Professional haircut and styling",
            price: 1500,
            duration: 45,
            image: "haircut.jpg",
            status: "active"
        },
        {
            _id: "service-2",
            name: "Hair Wash",
            category: "Hair",
            description: "Refreshing hair wash with shampoo and conditioning",
            price: 800,
            duration: 30,
            image: "hair-wash.jpg",
            status: "active"
        },
        {
            _id: "service-3",
            name: "Hair Straightening",
            category: "Hair",
            description: "Professional hair straightening treatment",
            price: 4000,
            duration: 120,
            image: "hair-straightening.jpg",
            status: "active"
        },
        {
            _id: "service-4",
            name: "Hair Rebonding",
            category: "Hair",
            description: "Professional hair rebonding treatment",
            price: 6000,
            duration: 180,
            image: "hair-rebonding.jpg",
            status: "active"
        },
        {
            _id: "service-5",
            name: "Hair Coloring",
            category: "Hair",
            description: "Professional hair coloring service",
            price: 5000,
            duration: 120,
            image: "hair-coloring.jpg",
            status: "active"
        },
        {
            _id: "service-6",
            name: "Highlights",
            category: "Hair",
            description: "Stylish hair highlights and color enhancement",
            price: 4500,
            duration: 120,
            image: "highlights.jpg",
            status: "active"
        },
        {
            _id: "service-7",
            name: "Hair Spa",
            category: "Hair",
            description: "Nourishing and relaxing hair spa treatment",
            price: 2500,
            duration: 60,
            image: "hair-spa.jpg",
            status: "active"
        },
        {
            _id: "service-8",
            name: "Scalp Treatment",
            category: "Hair",
            description: "Deep scalp cleansing and nourishing treatment",
            price: 2200,
            duration: 60,
            image: "scalp-treatment.jpg",
            status: "active"
        },
        {
            _id: "service-9",
            name: "Deep Conditioning",
            category: "Hair",
            description: "Intensive deep conditioning treatment for smooth hair",
            price: 1800,
            duration: 45,
            image: "deep-conditioning.jpg",
            status: "active"
        },
        {
            _id: "service-10",
            name: "Classic Facial",
            category: "Facial",
            description: "Classic facial for clean and refreshed skin",
            price: 2000,
            duration: 60,
            image: "classic-facial.jpg",
            status: "active"
        },
        {
            _id: "service-11",
            name: "Glow Facial",
            category: "Facial",
            description: "Brightening facial for a fresh glowing look",
            price: 3000,
            duration: 60,
            image: "glow-facial.jpg",
            status: "active"
        },
        {
            _id: "service-12",
            name: "Hydrating Facial",
            category: "Facial",
            description: "Hydrating facial for refreshed and moisturized skin",
            price: 2800,
            duration: 60,
            image: "hydrating-facial.jpg",
            status: "active"
        },
        {
            _id: "service-13",
            name: "Deep Cleansing Facial",
            category: "Facial",
            description: "Deep cleansing facial treatment",
            price: 2500,
            duration: 60,
            image: "deep-cleansing.jpg",
            status: "active"
        },
        {
            _id: "service-14",
            name: "Anti-Aging Facial",
            category: "Facial",
            description: "Premium facial treatment for refreshed and youthful-looking skin",
            price: 3500,
            duration: 75,
            image: "anti-aging.jpg",
            status: "active"
        },
        {
            _id: "service-15",
            name: "Manicure",
            category: "Nails",
            description: "Professional manicure treatment",
            price: 1200,
            duration: 45,
            image: "manicure.jpg",
            status: "active"
        },
        {
            _id: "service-16",
            name: "Pedicure",
            category: "Nails",
            description: "Relaxing and refreshing pedicure treatment",
            price: 1500,
            duration: 50,
            image: "pedicure.jpg",
            status: "active"
        },
        {
            _id: "service-17",
            name: "Gel Manicure",
            category: "Nails",
            description: "Long-lasting gel manicure treatment",
            price: 2200,
            duration: 60,
            image: "gel-manicure.jpg",
            status: "active"
        },
        {
            _id: "service-18",
            name: "Gel Pedicure",
            category: "Nails",
            description: "Long-lasting gel pedicure treatment",
            price: 2500,
            duration: 60,
            image: "gel-pedicure.jpg",
            status: "active"
        },
        {
            _id: "service-19",
            name: "Nail Art",
            category: "Nails",
            description: "Creative and stylish nail art designs",
            price: 1500,
            duration: 45,
            image: "nail-art.jpg",
            status: "active"
        },
        {
            _id: "service-20",
            name: "Full Body Massage",
            category: "Spa",
            description: "Relaxing full body massage treatment",
            price: 4000,
            duration: 90,
            image: "full-body-massage.jpg",
            status: "active"
        },
        {
            _id: "service-21",
            name: "Salon Spa",
            category: "Spa",
            description: "Complete relaxing salon spa experience",
            price: 4500,
            duration: 90,
            image: "salon-spa.jpg",
            status: "active"
        },
        {
            _id: "service-22",
            name: "Engagement Makeup",
            category: "Makeup",
            description: "Elegant engagement makeup look for your special day",
            price: 7000,
            duration: 120,
            image: "engagement-makeup.jpg",
            status: "active"
        }
    ];
}

async function ensureDemoUsers() {
    if (mongoose.connection.readyState !== 1) {
        seedFallbackData();
        return;
    }

    const requiredUsers = [
        {
            name: "Aurelia Administrator",
            email: "admin@aurelia.local",
            password: await bcrypt.hash("Demo123!", 10),
            phone: "03009990000",
            role: "admin"
        },
        {
            name: "Aurelia Customer",
            email: "customer@aurelia.local",
            password: await bcrypt.hash("Demo123!", 10),
            phone: "03001112222",
            role: "customer"
        },
        {
            name: "Sara Khan",
            email: "sara.khan@aurelia.local",
            password: await bcrypt.hash("Staff123!", 10),
            phone: "03001230001",
            role: "staff"
        }
    ];

    for (const userData of requiredUsers) {
        let user = await User.findOne({ email: userData.email.toLowerCase().trim() });

        if (!user) {
            user = await User.create(userData);
            console.log(`Created default demo user: ${userData.email}`);
        } else {
            const needsUpdate = user.role !== userData.role || user.phone !== userData.phone;
            if (needsUpdate) {
                user.role = userData.role;
                user.phone = userData.phone;
                await user.save();
            }
        }

        await ensureRoleProfile(user);
    }

    console.log("Ensured default demo users for login");
}

seedFallbackData();


// =====================================================
// SCHEMAS
// =====================================================

// USERS
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            default: null
        },

        role: {
            type: String,
            enum: ["admin", "staff", "customer"],
            default: "customer"
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);


// CUSTOMERS
const customerSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        address: {
            type: String,
            default: null
        },

        date_of_birth: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Customer = mongoose.model("Customer", customerSchema);


// STAFF
const staffSchema = new mongoose.Schema(
    {
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        specialization: {
            type: String,
            default: null
        },

        service_ids: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service"
        }],

        salary: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Staff = mongoose.model("Staff", staffSchema);

async function ensureRoleProfile(user) {
    if (!user) return null;

    if (user.role === "customer") {
        let customer = await Customer.findOne({ user_id: user._id });

        if (!customer) {
            customer = await Customer.create({
                user_id: user._id,
                address: null,
                date_of_birth: null
            });
        }

        return { customer };
    }

    if (user.role === "staff") {
        let staff = await Staff.findOne({ user_id: user._id });

        if (!staff) {
            staff = await Staff.create({
                user_id: user._id,
                specialization: null,
                salary: 0,
                status: "active"
            });
        }

        return { staff };
    }

    return null;
}


// SERVICES
const serviceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: null
        },

        price: {
            type: Number,
            required: true
        },

        duration: {
            type: Number,
            required: true
        },

        category: {
            type: String,
            required: true,
            trim: true,
            default: "Other"
        },

        image: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Service = mongoose.model("Service", serviceSchema);

async function seedDemoData() {
    try {
        const userCount = await User.countDocuments();
        const serviceCount = await Service.countDocuments();

        if (userCount > 0 && serviceCount > 0) {
            return;
        }

        if (serviceCount === 0) {
            const demoServices = [
            {
                name: "Haircut",
                category: "Hair",
                description: "Professional haircut and styling",
                price: 1500,
                duration: 45,
                image: "haircut.jpg",
                status: "active"
            },
            {
                name: "Hair Wash",
                category: "Hair",
                description: "Refreshing hair wash with shampoo and conditioning",
                price: 800,
                duration: 30,
                image: "hair-wash.jpg",
                status: "active"
            },
            {
                name: "Hair Straightening",
                category: "Hair",
                description: "Professional hair straightening treatment",
                price: 4000,
                duration: 120,
                image: "hair-straightening.jpg",
                status: "active"
            },
            {
                name: "Hair Rebonding",
                category: "Hair",
                description: "Professional hair rebonding treatment",
                price: 6000,
                duration: 180,
                image: "hair-rebonding.jpg",
                status: "active"
            },
            {
                name: "Hair Coloring",
                category: "Hair",
                description: "Professional hair coloring service",
                price: 5000,
                duration: 120,
                image: "hair-coloring.jpg",
                status: "active"
            },
            {
                name: "Highlights",
                category: "Hair",
                description: "Stylish hair highlights and color enhancement",
                price: 4500,
                duration: 120,
                image: "highlights.jpg",
                status: "active"
            },
            {
                name: "Hair Spa",
                category: "Hair",
                description: "Nourishing and relaxing hair spa treatment",
                price: 2500,
                duration: 60,
                image: "hair-spa.jpg",
                status: "active"
            },
            {
                name: "Scalp Treatment",
                category: "Hair",
                description: "Deep scalp cleansing and nourishing treatment",
                price: 2200,
                duration: 60,
                image: "scalp-treatment.jpg",
                status: "active"
            },
            {
                name: "Deep Conditioning",
                category: "Hair",
                description: "Intensive deep conditioning treatment for smooth hair",
                price: 1800,
                duration: 45,
                image: "deep-conditioning.jpg",
                status: "active"
            },
            {
                name: "Classic Facial",
                category: "Facial",
                description: "Classic facial for clean and refreshed skin",
                price: 2000,
                duration: 60,
                image: "classic-facial.jpg",
                status: "active"
            },
            {
                name: "Glow Facial",
                category: "Facial",
                description: "Brightening facial for a fresh glowing look",
                price: 3000,
                duration: 60,
                image: "glow-facial.jpg",
                status: "active"
            },
            {
                name: "Hydrating Facial",
                category: "Facial",
                description: "Hydrating facial for refreshed and moisturized skin",
                price: 2800,
                duration: 60,
                image: "hydrating-facial.jpg",
                status: "active"
            },
            {
                name: "Deep Cleansing Facial",
                category: "Facial",
                description: "Deep cleansing facial treatment",
                price: 2500,
                duration: 60,
                image: "deep-cleansing.jpg",
                status: "active"
            },
            {
                name: "Anti-Aging Facial",
                category: "Facial",
                description: "Premium facial treatment for refreshed and youthful-looking skin",
                price: 3500,
                duration: 75,
                image: "anti-aging.jpg",
                status: "active"
            },
            {
                name: "Manicure",
                category: "Nails",
                description: "Professional manicure treatment",
                price: 1200,
                duration: 45,
                image: "manicure.jpg",
                status: "active"
            },
            {
                name: "Pedicure",
                category: "Nails",
                description: "Relaxing and refreshing pedicure treatment",
                price: 1500,
                duration: 50,
                image: "pedicure.jpg",
                status: "active"
            },
            {
                name: "Gel Manicure",
                category: "Nails",
                description: "Long-lasting gel manicure treatment",
                price: 2200,
                duration: 60,
                image: "gel-manicure.jpg",
                status: "active"
            },
            {
                name: "Gel Pedicure",
                category: "Nails",
                description: "Long-lasting gel pedicure treatment",
                price: 2500,
                duration: 60,
                image: "gel-pedicure.jpg",
                status: "active"
            },
            {
                name: "Nail Art",
                category: "Nails",
                description: "Creative and stylish nail art designs",
                price: 1500,
                duration: 45,
                image: "nail-art.jpg",
                status: "active"
            },
            {
                name: "Full Body Massage",
                category: "Spa",
                description: "Relaxing full body massage treatment",
                price: 4000,
                duration: 90,
                image: "full-body-massage.jpg",
                status: "active"
            },
            {
                name: "Salon Spa",
                category: "Spa",
                description: "Complete relaxing salon spa experience",
                price: 4500,
                duration: 90,
                image: "salon-spa.jpg",
                status: "active"
            },
            {
                name: "Engagement Makeup",
                category: "Makeup",
                description: "Elegant engagement makeup look for your special day",
                price: 7000,
                duration: 120,
                image: "engagement-makeup.jpg",
                status: "active"
            }
        ];

            await Service.insertMany(demoServices);
        }

        if (userCount === 0) {
            const demoPassword = await bcrypt.hash("Demo123!", 10);
            const staffPassword = await bcrypt.hash("Staff123!", 10);

            const demoUsers = [
                {
                    name: "Aurelia Administrator",
                    email: "admin@aurelia.local",
                    password: demoPassword,
                    phone: "03009990000",
                    role: "admin"
                },
                {
                    name: "Aurelia Customer",
                    email: "customer@aurelia.local",
                    password: demoPassword,
                    phone: "03001112222",
                    role: "customer"
                },
                {
                    name: "Sara Khan",
                    email: "sara.khan@aurelia.local",
                    password: staffPassword,
                    phone: "03001230001",
                    role: "staff"
                }
            ];

            const users = await User.insertMany(demoUsers);

            for (const user of users) {
                await ensureRoleProfile(user);
            }
        }

        console.log("Demo users and services seeded successfully");
    } catch (error) {
        console.error("Demo data seeding failed:", error);
    }
}


// STAFF AVAILABILITY
const availabilitySchema = new mongoose.Schema(
    {
        staff_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Staff",
            required: true
        },

        day_of_week: {
            type: Number,
            required: true
        },

        start_time: {
            type: String,
            required: true
        },

        end_time: {
            type: String,
            required: true
        },

        break_start: {
            type: String,
            default: null
        },

        break_end: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const StaffAvailability = mongoose.model(
    "StaffAvailability",
    availabilitySchema
);


// PROMOTIONS
const promotionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: null
        },

        discount_type: {
            type: String,
            enum: ["percentage", "fixed"],
            required: true
        },

        discount_value: {
            type: Number,
            required: true
        },

        start_date: {
            type: Date,
            required: true
        },

        end_date: {
            type: Date,
            required: true
        },

        discount: {
            type: String,
            default: null
        },

        image: {
            type: String,
            default: null
        },

        category: {
            type: String,
            default: "Other"
        },

        is_active: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Promotion = mongoose.model("Promotion", promotionSchema);


// APPOINTMENTS
const appointmentSchema = new mongoose.Schema(
    {
        customer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },

        staff_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Staff",
            required: true
        },

        service_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },

        services: [{
            service_id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Service",
                required: true
            },
            name: { type: String, required: true },
            price: { type: Number, required: true },
            duration: { type: Number, required: true },
            category: { type: String, default: "Other" }
        }],

        appointment_date: {
            type: Date,
            required: true
        },

        start_time: {
            type: String,
            required: true
        },

        end_time: {
            type: String,
            required: true
        },

        total_amount: {
            type: Number,
            required: true
        },

        total_price: {
            type: Number,
            required: true
        },

        total_duration: {
            type: Number,
            default: 0
        },

        notes: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "completed",
                "cancelled"
            ],
            default: "pending"
        },

        discount: {
            type: Number,
            default: 0
        },

        payment_method: {
            type: String,
            default: "pay_at_salon"
        },

        payment_status: {
            type: String,
            enum: ["pending", "paid", "failed", "refunded", "verification_pending"],
            default: "pending"
        },

        transaction_reference: {
            type: String,
            default: null
        },

        payment_screenshot: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Appointment = mongoose.model(
    "Appointment",
    appointmentSchema
);


// PAYMENTS
const paymentSchema = new mongoose.Schema(
    {
        appointment_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
            required: true
        },

        amount: {
            type: Number,
            required: true
        },

        payment_method: {
            type: String,
            required: true
        },

        payment_status: {
            type: String,
            enum: ["pending", "paid", "failed", "refunded", "verification_pending"],
            default: "pending"
        },

        transaction_reference: {
            type: String,
            default: null
        },

        payment_screenshot: {
            type: String,
            default: null
        },

        paid_at: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

const Payment = mongoose.model("Payment", paymentSchema);


// =====================================================
// BASIC ROUTE
// =====================================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Salon & Spa Management API is running"
    });
});


// =====================================================
// AUTH MIDDLEWARE
// =====================================================

function authenticateToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Authorization token required"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}


// =====================================================
// ROLE MIDDLEWARE
// =====================================================

function allowRoles(...roles) {

    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        if (!roles.includes(req.user.role)) {

            return res.status(403).json({
                message: "Access denied"
            });
        }

        next();
    };
}


// =====================================================
// AUTH - REGISTER
// =====================================================

app.post("/api/auth/register", async (req, res) => {
    try {
        console.log("========== REGISTER ==========");
        console.log("REGISTER BODY:", req.body);

        const {
            name,
            email,
            password,
            phone,
            role
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        const cleanEmail = email.toLowerCase().trim();

        if (!isDatabaseReady()) {
            const existingUser = fallbackDb.users.find((user) => user.email === cleanEmail);

            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: "User with this email already exists"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = {
                _id: `user-${Date.now()}`,
                name: name.trim(),
                email: cleanEmail,
                password: hashedPassword,
                phone: phone || null,
                role: "customer"
            };

            fallbackDb.users.push(newUser);
            fallbackDb.customers.push({ user_id: newUser._id, address: null, date_of_birth: null });

            return res.status(201).json({
                success: true,
                message: "Registration successful",
                user: {
                    id: newUser._id,
                    name: newUser.name,
                    email: newUser.email,
                    phone: newUser.phone,
                    role: newUser.role
                }
            });
        }

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            console.log("❌ USER ALREADY EXISTS");

            return res.status(400).json({
                success: false,
                message: "User with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: cleanEmail,
            password: hashedPassword,
            phone: phone || null,
            role: "customer"
        });

        await ensureRoleProfile(user);

        console.log("✅ USER CREATED:", user.email);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("❌ REGISTER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed",
            error: error.message
        });
    }
});

// =====================================================
// AUTH - LOGIN
// =====================================================

app.post("/api/auth/login", async (req, res) => {
    try {
        console.log("========== LOGIN ==========");
        console.log("Request body:", req.body);

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email/phone/username and password are required"
            });
        }

        const inputIdentifier = String(email).trim();
        const cleanEmail = inputIdentifier.toLowerCase();

        let user = null;

        if (!isDatabaseReady()) {
            user = fallbackDb.users.find((entry) => {
                const values = [
                    entry.email,
                    entry.phone,
                    entry.name
                ].filter(Boolean).map((value) => String(value).trim().toLowerCase());

                return values.includes(cleanEmail) || values.some((value) => value.includes(cleanEmail));
            }) || null;
        } else {
            user = await User.findOne({
                $or: [
                    { email: cleanEmail },
                    { phone: inputIdentifier },
                    { name: { $regex: new RegExp(`^${inputIdentifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } }
                ]
            });
        }

        if (!user) {
            console.log("❌ USER NOT FOUND");

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            console.log("❌ PASSWORD DOES NOT MATCH");

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (isDatabaseReady()) {
            await ensureRoleProfile(user);
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role,
                name: user.name,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        console.log("✅ LOGIN SUCCESS");

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("❌ LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
});

// =====================================================
// CURRENT USER
// =====================================================

app.get(
    "/api/auth/me",
    authenticateToken,
    async (req, res) => {

        try {

            if (!isDatabaseReady()) {
                const fallbackUser = fallbackDb.users.find((entry) =>
                    String(entry._id) === String(req.user.id) ||
                    String(entry.email).toLowerCase() === String(req.user.email || "").toLowerCase()
                );

                if (!fallbackUser) {
                    return res.status(404).json({
                        message: "User not found"
                    });
                }

                return res.json({
                    success: true,
                    user: {
                        id: fallbackUser._id,
                        name: fallbackUser.name,
                        email: fallbackUser.email,
                        phone: fallbackUser.phone,
                        role: fallbackUser.role
                    }
                });
            }

            const user = await User.findById(
                req.user.id
            ).select("-password");

            if (!user) {

                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                }
            });

        } catch (error) {

            res.status(500).json({
                message: "Could not get user"
            });
        }
    }
);

app.put(
    "/api/auth/me",
    authenticateToken,
    async (req, res) => {
        try {
            const { name, phone } = req.body;
            if (!name || !name.trim()) {
                return res.status(400).json({ message: "Name is required" });
            }

            const user = await User.findByIdAndUpdate(
                req.user.id,
                { name: name.trim(), phone: phone?.trim() || null },
                { new: true, runValidators: true }
            ).select("-password");

            if (!user) return res.status(404).json({ message: "User not found" });

            res.json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                }
            });
        } catch (error) {
            res.status(500).json({ message: "Could not update profile" });
        }
    }
);


// =====================================================
// SERVICES - GET
// =====================================================

app.get(
    "/api/services",
    authenticateToken,
    async (req, res) => {

        try {
            let services = [];

            if (!isDatabaseReady()) {
                services = fallbackDb.services;
            } else {
                services = await Service.find().sort({ _id: -1 });
            }

            const normalizedServices = services.map((service) => ({
                ...service.toObject ? service.toObject() : service,
                category: service.category || inferServiceCategory(service.name),
                availability: service.status === "active"
            }));

            res.json({
                success: true,
                services: normalizedServices
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to get services"
            });
        }
    }
);


// =====================================================
// SERVICES - CREATE
// =====================================================

app.post(
    "/api/services",
    authenticateToken,
    allowRoles("admin"),
    async (req, res) => {

        try {

            const {
                name,
                description,
                price,
                duration,
                category,
                image
            } = req.body;

            if (
                !name ||
                price === undefined ||
                !duration
            ) {

                return res.status(400).json({
                    message:
                        "Name, price and duration are required"
                });
            }

            const service = await Service.create({
                name,
                description: description || null,
                price,
                duration,
                category: category || inferServiceCategory(name),
                image: image || null
            });

            res.status(201).json({
                success: true,
                service
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to create service"
            });
        }
    }
);


// =====================================================
// SERVICES - UPDATE
// =====================================================

app.put(
    "/api/services/:id",
    authenticateToken,
    allowRoles("admin"),
    async (req, res) => {

        try {

            const { id } = req.params;

            const {
                name,
                description,
                price,
                duration,
                status
            } = req.body;

            const service =
                await Service.findByIdAndUpdate(
                    id,
                    {
                        ...(name !== undefined && { name }),
                        ...(description !== undefined && {
                            description
                        }),
                        ...(price !== undefined && { price }),
                        ...(duration !== undefined && {
                            duration
                        }),
                        ...(status !== undefined && { status })
                    },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!service) {

                return res.status(404).json({
                    message: "Service not found"
                });
            }

            res.json({
                success: true,
                service
            });

        } catch (error) {

            res.status(500).json({
                message: "Failed to update service"
            });
        }
    }
);


// =====================================================
// SERVICES - DELETE
// =====================================================

app.delete(
    "/api/services/:id",
    authenticateToken,
    allowRoles("admin"),
    async (req, res) => {

        try {

            const { id } = req.params;

            const service =
                await Service.findByIdAndDelete(id);

            if (!service) {

                return res.status(404).json({
                    message: "Service not found"
                });
            }

            res.json({
                success: true,
                message: "Service deleted"
            });

        } catch (error) {

            res.status(500).json({
                message: "Failed to delete service"
            });
        }
    }
);


// =====================================================
// STAFF - GET
// =====================================================

app.get(
    "/api/staff",
    authenticateToken,
    allowRoles("admin", "staff"),
    async (req, res) => {

        try {

            const staff = await Staff.find()
                .populate(
                    "user_id",
                    "name email phone"
                )
                .sort({ _id: -1 });

            const formattedStaff = staff.map((s) => ({
                id: s._id,
                specialization: s.specialization,
                salary: s.salary,
                status: s.status,

                user_id: s.user_id?._id,
                name: s.user_id?.name,
                email: s.user_id?.email,
                phone: s.user_id?.phone
            }));

            res.json({
                success: true,
                staff: formattedStaff
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Failed to get staff"
            });
        }
    }
);

app.get(
    "/api/staff/me/overview",
    authenticateToken,
    allowRoles("staff"),
    async (req, res) => {
        try {
            const staff = await Staff.findOne({ user_id: req.user.id })
                .populate("user_id", "name email phone")
                .populate("service_ids", "name category duration");

            if (!staff) {
                return res.status(404).json({ message: "Staff profile not found" });
            }

            const appointments = await Appointment.find({ staff_id: staff._id })
                .populate({ path: "customer_id", populate: { path: "user_id", select: "name phone" } })
                .sort({ appointment_date: 1, start_time: 1 });
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const todayAppointments = appointments.filter((appointment) => new Date(appointment.appointment_date).getTime() === today.getTime());

            res.json({
                success: true,
                staff: {
                    id: staff._id,
                    name: staff.user_id?.name,
                    email: staff.user_id?.email,
                    phone: staff.user_id?.phone,
                    specialization: staff.specialization,
                    status: staff.status,
                    services: staff.service_ids || []
                },
                stats: {
                    today: todayAppointments.length,
                    pending: appointments.filter((appointment) => appointment.status === "pending").length,
                    confirmed: appointments.filter((appointment) => appointment.status === "confirmed").length,
                    completed: appointments.filter((appointment) => appointment.status === "completed").length
                },
                appointments: appointments.map((appointment) => ({
                    id: appointment._id,
                    booking_id: `APT${String(appointment._id).slice(-8).toUpperCase()}`,
                    customer_name: appointment.customer_id?.user_id?.name || "Customer",
                    customer_phone: appointment.customer_id?.user_id?.phone,
                    services: appointment.services,
                    appointment_date: appointment.appointment_date,
                    start_time: appointment.start_time,
                    end_time: appointment.end_time,
                    duration: appointment.total_duration,
                    total_price: appointment.total_price || appointment.total_amount,
                    status: appointment.status
                }))
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to load staff dashboard" });
        }
    }
);

app.get(
    "/api/staff/me/availability",
    authenticateToken,
    allowRoles("staff"),
    async (req, res) => {
        try {
            const staff = await Staff.findOne({ user_id: req.user.id });
            if (!staff) return res.status(404).json({ message: "Staff profile not found" });
            const availability = await StaffAvailability.find({ staff_id: staff._id }).sort({ day_of_week: 1 });
            const appointments = await Appointment.find({ staff_id: staff._id, status: { $ne: "cancelled" } }).sort({ appointment_date: 1, start_time: 1 });
            res.json({
                success: true,
                availability,
                busy: appointments.map((appointment) => ({
                    date: appointment.appointment_date,
                    start_time: appointment.start_time,
                    end_time: appointment.end_time,
                    status: appointment.status
                }))
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to load staff availability" });
        }
    }
);


// =====================================================
// STAFF - CREATE
// =====================================================

app.post(
    "/api/staff",
    authenticateToken,
    allowRoles("admin"),
    async (req, res) => {

        const session =
            await mongoose.startSession();

        try {

            const {
                name,
                email,
                password,
                phone,
                specialization,
                salary,
                service_ids
            } = req.body;

            if (!name || !email || !password) {

                return res.status(400).json({
                    message:
                        "Name, email and password are required"
                });
            }

            session.startTransaction();

            const existing =
                await User.findOne({
                    email: email.toLowerCase()
                }).session(session);

            if (existing) {

                await session.abortTransaction();

                return res.status(400).json({
                    message: "Email already exists"
                });
            }

            const hashedPassword =
                await bcrypt.hash(password, 10);

            const users = await User.create(
                [
                    {
                        name,
                        email: email.toLowerCase(),
                        password: hashedPassword,
                        phone: phone || null,
                        role: "staff"
                    }
                ],
                { session }
            );

            const user = users[0];

            const staffs = await Staff.create(
                [
                    {
                        user_id: user._id,
                        specialization:
                            specialization || null,
                        service_ids: Array.isArray(service_ids) ? service_ids : [],
                        salary: salary || 0
                    }
                ],
                { session }
            );

            await session.commitTransaction();

            res.status(201).json({
                success: true,

                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                },

                staff: staffs[0]
            });

        } catch (error) {

            await session.abortTransaction();

            console.error(error);

            res.status(500).json({
                message: "Failed to create staff"
            });

        } finally {

            session.endSession();
        }
    }
);


// =====================================================
// CUSTOMERS - GET
// =====================================================

app.get(
    "/api/customers",
    authenticateToken,
    allowRoles("admin", "staff"),
    async (req, res) => {

        try {

            const customers =
                await Customer.find()
                    .populate(
                        "user_id",
                        "name email phone createdAt"
                    )
                    .sort({ _id: -1 });

            const formattedCustomers =
                customers.map((c) => ({
                    id: c._id,
                    address: c.address,
                    date_of_birth:
                        c.date_of_birth,

                    user_id: c.user_id?._id,
                    name: c.user_id?.name,
                    email: c.user_id?.email,
                    phone: c.user_id?.phone,
                    created_at:
                        c.user_id?.createdAt
                }));

            res.json({
                success: true,
                customers: formattedCustomers
            });

        } catch (error) {

            res.status(500).json({
                message: "Failed to get customers"
            });
        }
    }
);

app.put(
    "/api/users/:id/role",
    authenticateToken,
    allowRoles("admin"),
    async (req, res) => {
        try {
            const { role } = req.body;
            if (!["customer", "staff", "admin"].includes(role)) {
                return res.status(400).json({ message: "Role must be customer, staff, or admin" });
            }
            const user = await User.findByIdAndUpdate(
                req.params.id,
                { role },
                { new: true, runValidators: true }
            ).select("-password");
            if (!user) return res.status(404).json({ message: "User not found" });
            await ensureRoleProfile(user);
            res.json({
                success: true,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Failed to update user role" });
        }
    }
);


// =====================================================
// AVAILABILITY - GET
// =====================================================

app.get(
    "/api/availability/:staffId",
    authenticateToken,
    async (req, res) => {

        try {

            const {
                staffId
            } = req.params;

            const availability =
                await StaffAvailability.find({
                    staff_id: staffId
                })
                .sort({
                    day_of_week: 1,
                    start_time: 1
                });

            res.json({
                success: true,
                availability
            });

        } catch (error) {

            res.status(500).json({
                message:
                    "Failed to get availability"
            });
        }
    }
);


// =====================================================
// AVAILABILITY - CREATE
// =====================================================

app.post(
    "/api/availability",
    authenticateToken,
    allowRoles("admin", "staff"),
    async (req, res) => {

        try {

            const {
                staff_id,
                day_of_week,
                start_time,
                end_time,
                break_start,
                break_end
            } = req.body;

            const availability =
                await StaffAvailability.create({
                    staff_id,
                    day_of_week,
                    start_time,
                    end_time,
                    break_start: break_start || null,
                    break_end: break_end || null
                });

            res.status(201).json({
                success: true,
                availability
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                    "Failed to create availability"
            });
        }
    }
);


// =====================================================
// PROMOTIONS - GET
// =====================================================

app.get(
    "/api/promotions",
    authenticateToken,
    async (req, res) => {

        try {

            let promotions = await Promotion.find({ is_active: { $ne: false } }).sort({ _id: -1 });

            if (promotions.length === 0) {
                const validFrom = new Date();
                const validUntil = new Date(validFrom);
                validUntil.setDate(validUntil.getDate() + 90);
                promotions = await Promotion.insertMany(DEFAULT_PROMOTIONS.map((promotion) => ({
                    ...promotion,
                    start_date: validFrom,
                    end_date: validUntil,
                    is_active: true
                })));
            }

            res.json({
                success: true,
                promotions
            });

        } catch (error) {

            res.status(500).json({
                message:
                    "Failed to get promotions"
            });
        }
    }
);


// =====================================================
// PROMOTIONS - CREATE
// =====================================================

app.post(
    "/api/promotions",
    authenticateToken,
    allowRoles("admin"),
    async (req, res) => {

        try {

            const {
                title,
                description,
                discount_type,
                discount_value,
                start_date,
                end_date,
                discount,
                image,
                category,
                is_active
            } = req.body;

            const promotion =
                await Promotion.create({
                    title,
                    description:
                        description || null,
                    discount_type,
                    discount_value,
                    start_date,
                    end_date,
                    discount: discount || null,
                    image: image || null,
                    category: category || "Other",
                    is_active: is_active !== false
                });

            res.status(201).json({
                success: true,
                promotion
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                    "Failed to create promotion"
            });
        }
    }
);


// =====================================================
// APPOINTMENTS - CUSTOMER CREATE
// =====================================================

app.get(
    "/api/appointments/availability",
    authenticateToken,
    allowRoles("customer"),
    async (req, res) => {
        const { date } = req.query;
        const requestedServiceIds = String(req.query.service_ids || "")
            .split(",")
            .map((id) => id.trim())
            .filter(Boolean);
        if (!isValidBookingDate(date)) {
            return res.status(400).json({
                message: "Choose a today or future date. Sundays are closed."
            });
        }

        const selectedServices = requestedServiceIds.length
            ? await Service.find({ _id: { $in: requestedServiceIds }, status: "active" })
            : [];
        const requestedDuration = selectedServices.reduce((sum, service) => sum + Number(service.duration || 0), 0) || BOOKING_CONFIG.slotMinutes;
        const staffMembers = await Staff.find({ status: "active" }).populate("user_id", "name");
        const dayOfWeek = new Date(`${date}T00:00:00`).getDay();
        const availability = await StaffAvailability.find({
            staff_id: { $in: staffMembers.map((staff) => staff._id) },
            day_of_week: dayOfWeek
        });
        const appointments = await Appointment.find({
            appointment_date: new Date(`${date}T00:00:00`),
            status: { $ne: "cancelled" }
        }).select("staff_id start_time end_time");

        const slots = getBookingSlots(requestedDuration).map((slot) => {
            const availableStaff = staffMembers.filter((staff) => {
                const qualified = !staff.service_ids?.length || requestedServiceIds.every((serviceId) => staff.service_ids.some((assignedId) => String(assignedId) === String(serviceId)));
                const schedule = availability.find((entry) => String(entry.staff_id) === String(staff._id));
                const withinSchedule = !schedule || (
                    toMinutes(slot.startTime) >= toMinutes(schedule.start_time) &&
                    toMinutes(slot.endTime) <= toMinutes(schedule.end_time) &&
                    !(schedule.break_start && schedule.break_end &&
                        toMinutes(slot.startTime) < toMinutes(schedule.break_end) &&
                        toMinutes(slot.endTime) > toMinutes(schedule.break_start))
                );
                const conflict = appointments.some((appointment) =>
                    String(appointment.staff_id) === String(staff._id) &&
                    toMinutes(appointment.start_time) < toMinutes(slot.endTime) &&
                    toMinutes(appointment.end_time) > toMinutes(slot.startTime)
                );
                return qualified && withinSchedule && !conflict;
            });
            return {
                ...slot,
                available: availableStaff.length > 0,
                staff: availableStaff.map((staff) => ({ id: staff._id, name: staff.user_id?.name || "Available stylist" }))
            };
        });

        res.json({ success: true, slots, config: BOOKING_CONFIG });
    }
);

app.post(
    "/api/appointments",
    authenticateToken,
    allowRoles("customer"),
    async (req, res) => {

        try {

            const {
                service_id,
                service_ids,
                appointment_date,
                start_time,
                end_time,
                customer_name,
                mobile_number,
                email,
                notes,
                payment_method,
                payment_status,
                transaction_reference,
                payment_screenshot
            } = req.body;

            const requestedServiceIds = Array.isArray(service_ids) && service_ids.length > 0
                ? service_ids
                : service_id
                    ? [service_id]
                    : [];

            if (!customer_name || !mobile_number || requestedServiceIds.length === 0 || !appointment_date || !start_time) {
                return res.status(400).json({ message: "Name, mobile, service, date and time are required" });
            }

            if (!isValidPakistanMobile(mobile_number)) {
                return res.status(400).json({ message: "Enter a valid Pakistani mobile number, e.g. 03XX-XXXXXXX" });
            }

            if (!isValidBookingDate(appointment_date)) {
                return res.status(400).json({ message: "Choose a valid future date. Sundays are closed." });
            }

            if (!isDatabaseReady()) {
                const fallbackCustomer = fallbackDb.customers.find((entry) =>
                    String(entry.user_id) === String(req.user.id) ||
                    String(fallbackDb.users.find((user) => String(user._id) === String(entry.user_id))?.email || "").toLowerCase() === String(req.user.email || "").toLowerCase()
                );
                if (!fallbackCustomer) {
                    return res.status(404).json({ message: "Customer profile not found" });
                }

                const fallbackServices = fallbackDb.services.filter((service) => requestedServiceIds.includes(String(service._id)) && service.status === "active");
                if (fallbackServices.length !== requestedServiceIds.length) {
                    return res.status(404).json({ message: "One or more selected services are no longer available" });
                }

                const serviceSnapshot = fallbackServices.map((service) => ({
                    service_id: service._id,
                    name: service.name,
                    price: service.price,
                    duration: service.duration,
                    category: service.category || inferServiceCategory(service.name)
                }));
                const totalPrice = serviceSnapshot.reduce((sum, service) => sum + service.price, 0);
                const totalDuration = serviceSnapshot.reduce((sum, service) => sum + service.duration, 0);
                const calculatedEndTime = toTime(toMinutes(start_time) + totalDuration);

                if (toMinutes(start_time) < toMinutes(BOOKING_CONFIG.openingTime) || toMinutes(calculatedEndTime) > toMinutes(BOOKING_CONFIG.closingTime)) {
                    return res.status(400).json({ message: "The selected time does not fit the total service duration" });
                }

                const fallbackStaff = fallbackDb.staff[0];
                const fallbackStaffUser = fallbackDb.users.find((entry) => String(entry._id) === String(fallbackStaff?.user_id));
                const fallbackAppointment = {
                    _id: `apt-${Date.now()}`,
                    customer_id: fallbackCustomer.user_id,
                    staff_id: fallbackStaff?.user_id || "staff-demo",
                    service_id: fallbackServices[0]._id,
                    services: serviceSnapshot,
                    appointment_date: new Date(`${appointment_date}T00:00:00`),
                    start_time,
                    end_time: calculatedEndTime,
                    total_amount: totalPrice,
                    total_price: totalPrice,
                    total_duration: totalDuration,
                    notes: notes || null,
                    status: "pending",
                    discount: 0,
                    payment_method: payment_method || "pay_at_salon",
                    payment_status: ["pending", "paid", "failed", "verification_pending"].includes(payment_status) ? payment_status : "pending",
                    transaction_reference: transaction_reference && String(transaction_reference).trim() ? String(transaction_reference).trim() : null,
                    payment_screenshot: payment_screenshot && String(payment_screenshot).trim() ? String(payment_screenshot).trim() : null,
                    createdAt: new Date(),
                    updatedAt: new Date()
                };

                fallbackDb.appointments.push(fallbackAppointment);

                const userRecord = fallbackDb.users.find((entry) => String(entry._id) === String(req.user.id));
                if (userRecord) {
                    userRecord.name = customer_name.trim();
                    userRecord.phone = mobile_number.trim();
                    if (email) userRecord.email = email.trim().toLowerCase();
                }

                return res.status(201).json({
                    success: true,
                    appointment: {
                        ...fallbackAppointment,
                        booking_id: `APT${String(fallbackAppointment._id).slice(-8).toUpperCase()}`,
                        staff_name: fallbackStaffUser?.name || "Assigned stylist"
                    }
                });
            }

            // Find customer
            let customer = await Customer.findOne({ user_id: req.user.id });

            if (!customer) {
                const profiles = await ensureRoleProfile(await User.findById(req.user.id));
                customer = profiles?.customer;
            }

            if (!customer) {
                return res.status(404).json({ message: "Customer profile not found" });
            }


            // Check service
            const services = await Service.find({
                _id: { $in: requestedServiceIds },
                status: "active"
            });

            if (services.length !== requestedServiceIds.length) {

                return res.status(404).json({
                    message: "One or more selected services are no longer available"
                });
            }

            const serviceById = new Map(services.map((service) => [String(service._id), service]));
            const orderedServices = requestedServiceIds.map((id) => serviceById.get(String(id)));
            const serviceSnapshot = orderedServices.map((service) => ({
                service_id: service._id,
                name: service.name,
                price: service.price,
                duration: service.duration,
                category: service.category || inferServiceCategory(service.name)
            }));
            const totalPrice = serviceSnapshot.reduce((sum, service) => sum + service.price, 0);
            const totalDuration = serviceSnapshot.reduce((sum, service) => sum + service.duration, 0);
            const calculatedEndTime = toTime(toMinutes(start_time) + totalDuration);

            if (toMinutes(start_time) < toMinutes(BOOKING_CONFIG.openingTime) || toMinutes(calculatedEndTime) > toMinutes(BOOKING_CONFIG.closingTime)) {
                return res.status(400).json({ message: "The selected time does not fit the total service duration" });
            }

            const staffCandidates = await Staff.find({ status: "active" }).populate("user_id", "name");
            const dayOfWeek = new Date(`${appointment_date}T00:00:00`).getDay();
            const availability = await StaffAvailability.find({
                staff_id: { $in: staffCandidates.map((candidate) => candidate._id) },
                day_of_week: dayOfWeek
            });
            const staff = staffCandidates.find((candidate) => {
                const schedule = availability.find((entry) => String(entry.staff_id) === String(candidate._id));
                const withinSchedule = !schedule || (
                    toMinutes(start_time) >= toMinutes(schedule.start_time) &&
                    toMinutes(calculatedEndTime) <= toMinutes(schedule.end_time) &&
                    !(schedule.break_start && schedule.break_end &&
                        toMinutes(start_time) < toMinutes(schedule.break_end) &&
                        toMinutes(calculatedEndTime) > toMinutes(schedule.break_start))
                );
                const qualified = !candidate.service_ids?.length || requestedServiceIds.every((serviceId) => candidate.service_ids.some((assignedId) => String(assignedId) === String(serviceId)));
                return qualified && withinSchedule;
            });

            if (!staff) {

                return res.status(404).json({
                    message: "No suitable staff is available for the selected services and time"
                });
            }


            // Check overlapping appointment
            const conflict =
                await Appointment.findOne({
                    staff_id: staff._id,
                    appointment_date:
                        new Date(`${appointment_date}T00:00:00`),

                    status: {
                        $ne: "cancelled"
                    },

                    start_time: {
                        $lt: calculatedEndTime
                    },

                    end_time: {
                        $gt: start_time
                    }
                });

            if (conflict) {

                return res.status(400).json({
                    message:
                        "Staff is already booked for this time"
                });
            }


            const normalizedPaymentMethod = payment_method || "pay_at_salon";
            const normalizedPaymentStatus = ["pending", "paid", "failed", "verification_pending"].includes(payment_status) ? payment_status : "pending";
            const normalizedTransactionReference = transaction_reference && String(transaction_reference).trim() ? String(transaction_reference).trim() : null;
            const normalizedPaymentScreenshot = payment_screenshot && String(payment_screenshot).trim() ? String(payment_screenshot).trim() : null;

            if (!isDatabaseReady()) {
                const fallbackCustomer = fallbackDb.customers.find((entry) =>
                    String(entry.user_id) === String(req.user.id) ||
                    String(fallbackDb.users.find((user) => String(user._id) === String(entry.user_id))?.email || "").toLowerCase() === String(req.user.email || "").toLowerCase()
                );
                const fallbackStaff = fallbackDb.staff[0];
                const fallbackStaffUser = fallbackDb.users.find((entry) => String(entry._id) === String(fallbackStaff?.user_id));
                const fallbackAppointment = {
                    _id: `apt-${Date.now()}`,
                    customer_id: fallbackCustomer?.user_id || req.user.id,
                    staff_id: fallbackStaff?.user_id || "staff-demo",
                    service_id: orderedServices[0]._id,
                    services: serviceSnapshot,
                    appointment_date: new Date(`${appointment_date}T00:00:00`),
                    start_time,
                    end_time: calculatedEndTime,
                    total_amount: totalPrice,
                    total_price: totalPrice,
                    total_duration: totalDuration,
                    notes: notes || null,
                    status: "pending",
                    discount: 0,
                    payment_method: normalizedPaymentMethod,
                    payment_status: normalizedPaymentStatus,
                    transaction_reference: normalizedTransactionReference,
                    payment_screenshot: normalizedPaymentScreenshot,
                    createdAt: new Date(),
                    updatedAt: new Date()
                };

                fallbackDb.appointments.push(fallbackAppointment);

                await User.findByIdAndUpdate(req.user.id, {
                    ...(customer_name && { name: customer_name.trim() }),
                    ...(mobile_number && { phone: mobile_number.trim() }),
                    ...(email && { email: email.trim().toLowerCase() })
                }).catch(() => {});

                return res.status(201).json({
                    success: true,
                    appointment: {
                        ...fallbackAppointment,
                        booking_id: `APT${String(fallbackAppointment._id).slice(-8).toUpperCase()}`,
                        staff_name: fallbackStaffUser?.name || "Assigned stylist"
                    }
                });
            }

            const appointment =
                await Appointment.create({
                    customer_id:
                        customer._id,

                    staff_id: staff._id,

                    service_id: orderedServices[0]._id,
                    services: serviceSnapshot,

                    appointment_date:
                        new Date(`${appointment_date}T00:00:00`),

                    start_time,

                    end_time: calculatedEndTime,

                    total_amount: totalPrice,
                    total_price: totalPrice,
                    total_duration: totalDuration,

                    discount: 0,
                    payment_method: normalizedPaymentMethod,
                    payment_status: normalizedPaymentStatus,
                    transaction_reference: normalizedTransactionReference,
                    payment_screenshot: normalizedPaymentScreenshot,

                    notes: notes || null
                });

            await Payment.create({
                appointment_id: appointment._id,
                amount: totalPrice,
                payment_method: normalizedPaymentMethod,
                payment_status: normalizedPaymentStatus,
                transaction_reference: normalizedTransactionReference,
                payment_screenshot: normalizedPaymentScreenshot
            });

            await User.findByIdAndUpdate(req.user.id, {
                ...(customer_name && { name: customer_name.trim() }),
                ...(mobile_number && { phone: mobile_number.trim() }),
                ...(email && { email: email.trim().toLowerCase() })
            });

            res.status(201).json({
                success: true,
                appointment: {
                    ...appointment.toObject(),
                    booking_id: `APT${String(appointment._id).slice(-8).toUpperCase()}`,
                    staff_name: staff.user_id?.name || "Assigned stylist"
                }
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                    "Failed to book appointment"
            });
        }
    }
);


// =====================================================
// APPOINTMENTS - CUSTOMER GET OWN
// =====================================================

app.get(
    "/api/appointments/my",
    authenticateToken,
    allowRoles("customer"),
    async (req, res) => {

        try {

            if (!isDatabaseReady()) {
                const fallbackCustomer = fallbackDb.customers.find((entry) =>
                    String(entry.user_id) === String(req.user.id) ||
                    String(fallbackDb.users.find((user) => String(user._id) === String(entry.user_id))?.email || "").toLowerCase() === String(req.user.email || "").toLowerCase()
                );
                const fallbackUser = fallbackDb.users.find((entry) => String(entry.email).toLowerCase() === String(req.user.email || "").toLowerCase()) || fallbackDb.users.find((entry) => String(entry._id) === String(req.user.id));
                const appointments = fallbackDb.appointments.filter((appointment) => {
                    const sameCustomer = String(appointment.customer_id) === String(fallbackCustomer?.user_id || fallbackUser?._id || req.user.id);
                    const sameCustomerEmail = String(fallbackUser?.email || "").toLowerCase() === String(fallbackDb.users.find((user) => String(user._id) === String(appointment.customer_id))?.email || "").toLowerCase();
                    return sameCustomer || sameCustomerEmail;
                });
                const formatted = appointments.map((appointment) => {
                    const fallbackStaff = fallbackDb.staff.find((entry) => String(entry.user_id) === String(appointment.staff_id));
                    const fallbackStaffUser = fallbackDb.users.find((entry) => String(entry._id) === String(fallbackStaff?.user_id));
                    const customerUser = fallbackDb.users.find((entry) => String(entry._id) === String(appointment.customer_id));
                    return {
                        ...appointment,
                        id: appointment._id,
                        booking_id: `APT${String(appointment._id).slice(-8).toUpperCase()}`,
                        customer_name: customerUser?.name || "Customer",
                        service_name: appointment.services?.[0]?.name,
                        services: appointment.services || [],
                        total_price: appointment.total_price || appointment.total_amount,
                        duration: appointment.total_duration,
                        staff_name: fallbackStaffUser?.name || "Assigned stylist",
                        mobile_number: customerUser?.phone || fallbackDb.users.find((entry) => String(entry._id) === String(req.user.id))?.phone,
                        staff_id: appointment.staff_id,
                        payment_method: appointment.payment_method || "pay_at_salon",
                        payment_status: appointment.payment_status || "pending",
                        transaction_reference: appointment.transaction_reference || null,
                        payment_screenshot: appointment.payment_screenshot || null,
                        notes: appointment.notes || "",
                        discount: appointment.discount || 0
                    };
                }).sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

                return res.json({ success: true, appointments: formatted });
            }

            const customer =
                await Customer.findOne({
                    user_id: req.user.id
                });

            if (!customer) {

                return res.status(404).json({
                    message:
                        "Customer profile not found"
                });
            }

            const appointments =
                await Appointment.find({
                    customer_id: customer._id
                })
                .populate(
                    "service_id",
                    "name duration price"
                )
                .populate({
                    path: "customer_id",
                    populate: {
                        path: "user_id",
                        select: "name phone"
                    }
                })
                .populate(
                    {
                        path: "staff_id",
                        populate: {
                            path: "user_id",
                            select: "name"
                        }
                    }
                )
                .sort({
                    appointment_date: -1,
                    start_time: -1
                });

            const payments = await Payment.find({
                appointment_id: { $in: appointments.map((appointment) => appointment._id) }
            });
            const paymentByAppointment = new Map(
                payments.map((payment) => [String(payment.appointment_id), payment])
            );

            const formatted =
                appointments.map((a) => ({
                    ...a.toObject(),

                        id: a._id,
                        booking_id: `APT${String(a._id).slice(-8).toUpperCase()}`,

                    service_name:
                        a.service_id?.name,

                    services: a.services?.length
                        ? a.services
                        : a.service_id
                            ? [{ name: a.service_id.name, price: a.service_id.price, duration: a.service_id.duration }]
                            : [],

                    total_price: a.total_price || a.total_amount,

                    duration:
                        a.service_id?.duration,

                    staff_name:
                        a.staff_id?.user_id?.name,

                    mobile_number:
                        a.customer_id?.user_id?.phone,

                    staff_id: a.staff_id?._id,
                    payment_method: a.payment_method || paymentByAppointment.get(String(a._id))?.payment_method,
                    payment_status: a.payment_status || paymentByAppointment.get(String(a._id))?.payment_status || "pending",
                    discount: a.discount || 0
                }));

            res.json({
                success: true,
                appointments: formatted
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                    "Failed to get appointments"
            });
        }
    }
);


// =====================================================
// APPOINTMENTS - ADMIN/STAFF GET ALL
// =====================================================

app.get(
    "/api/appointments",
    authenticateToken,
    allowRoles("admin", "staff"),
    async (req, res) => {

        try {

            if (!isDatabaseReady()) {
                const formatted = fallbackDb.appointments.map((appointment) => {
                    const customerUser = fallbackDb.users.find((entry) => String(entry._id) === String(appointment.customer_id));
                    const staffUser = fallbackDb.users.find((entry) => String(entry._id) === String(appointment.staff_id));
                    return {
                        ...appointment,
                        id: appointment._id,
                        booking_id: `APT${String(appointment._id).slice(-8).toUpperCase()}`,
                        customer_name: customerUser?.name || "Customer",
                        service_name: appointment.services?.[0]?.name || "Service",
                        services: appointment.services || [],
                        price: appointment.total_price || appointment.total_amount,
                        duration: appointment.total_duration || 0,
                        total_price: appointment.total_price || appointment.total_amount,
                        staff_name: staffUser?.name || "Assigned stylist",
                        mobile_number: customerUser?.phone || "",
                        payment_method: appointment.payment_method || "pay_at_salon",
                        payment_status: appointment.payment_status || "pending",
                        transaction_reference: appointment.transaction_reference || null,
                        payment_screenshot: appointment.payment_screenshot || null,
                        notes: appointment.notes || "",
                        status: appointment.status || "pending"
                    };
                }).sort((a, b) => new Date(b.appointment_date) - new Date(a.appointment_date));

                return res.json({
                    success: true,
                    appointments: formatted
                });
            }

            const appointments =
                await Appointment.find()
                    .populate(
                        {
                            path: "customer_id",
                            populate: {
                                path: "user_id",
                                select: "name phone"
                            }
                        }
                    )
                    .populate(
                        "service_id",
                        "name price duration"
                    )
                    .populate(
                        {
                            path: "staff_id",
                            populate: {
                                path: "user_id",
                                select: "name"
                            }
                        }
                    )
                    .sort({
                        appointment_date: -1,
                        start_time: -1
                    });

            const formatted =
                appointments.map((a) => ({
                    ...a.toObject(),

                    id: a._id,
                    booking_id: `APT${String(a._id).slice(-8).toUpperCase()}`,

                    customer_name:
                        a.customer_id?.user_id?.name,

                    service_name:
                        a.service_id?.name,

                    services: a.services?.length
                        ? a.services
                        : a.service_id
                            ? [{ name: a.service_id.name, price: a.service_id.price, duration: a.service_id.duration }]
                            : [],

                    price:
                        a.service_id?.price,

                    duration:
                        a.service_id?.duration,

                    total_price: a.total_price || a.total_amount,

                    staff_name:
                        a.staff_id?.user_id?.name,

                    mobile_number:
                        a.customer_id?.user_id?.phone,

                    payment_method: a.payment_method || "pay_at_salon",
                    payment_status: a.payment_status || "pending",
                    transaction_reference: a.transaction_reference || null,
                    payment_screenshot: a.payment_screenshot || null,
                    notes: a.notes || ""
                }));

            res.json({
                success: true,
                appointments: formatted
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                    "Failed to get appointments"
            });
        }
    }
);


// =====================================================
// APPOINTMENT STATUS UPDATE
// =====================================================

app.put(
    "/api/appointments/:id/status",
    authenticateToken,
    allowRoles("admin", "staff"),
    async (req, res) => {

        try {

            const { id } = req.params;
            const { status } = req.body;

            const allowedStatuses = [
                "pending",
                "confirmed",
                "completed",
                "cancelled"
            ];

            if (!allowedStatuses.includes(status)) {

                return res.status(400).json({
                    message: "Invalid status"
                });
            }

            const appointmentQuery = req.user.role === "staff"
                ? { _id: id, staff_id: (await Staff.findOne({ user_id: req.user.id }))?._id }
                : { _id: id };
            const appointment =
                await Appointment.findByIdAndUpdate(
                    appointmentQuery,
                    { status },
                    {
                        new: true,
                        runValidators: true
                    }
                );

            if (!appointment) {

                return res.status(404).json({
                    message:
                        "Appointment not found"
                });
            }

            res.json({
                success: true,
                appointment
            });

        } catch (error) {

            res.status(500).json({
                message:
                    "Failed to update appointment"
            });
        }
    }
);


// =====================================================
// BILLING - CREATE PAYMENT
// =====================================================

app.post(
    "/api/payments",
    authenticateToken,
    allowRoles("admin", "staff"),
    async (req, res) => {

        try {

            const {
                appointment_id,
                amount,
                payment_method
            } = req.body;

            const appointment =
                await Appointment.findById(
                    appointment_id
                );

            if (!appointment) {

                return res.status(404).json({
                    message:
                        "Appointment not found"
                });
            }

            const payment =
                await Payment.create({
                    appointment_id,
                    amount,
                    payment_method,
                    payment_status: "pending"
                });

            res.status(201).json({
                success: true,
                payment
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message: "Payment failed"
            });
        }
    }
);


// =====================================================
// BILLING - GET
// =====================================================

app.get(
    "/api/payments",
    authenticateToken,
    allowRoles("admin", "staff", "customer"),
    async (req, res) => {

        try {

            const customer = req.user.role === "customer"
                ? await Customer.findOne({ user_id: req.user.id })
                : null;
            const appointmentFilter = customer ? { customer_id: customer._id } : {};
            const customerAppointments = customer
                ? await Appointment.find(appointmentFilter).select("_id")
                : [];
            const payments =
                await Payment.find(customer
                    ? { appointment_id: { $in: customerAppointments.map((appointment) => appointment._id) } }
                    : {})
                    .populate({
                        path: "appointment_id",
                        populate: [
                            {
                                path: "customer_id",
                                populate: {
                                    path: "user_id",
                                    select: "name"
                                }
                            },
                            {
                                path: "service_id",
                                select: "name"
                            }
                        ]
                    })
                    .sort({
                        paid_at: -1
                    });

            const formatted =
                payments.map((p) => ({
                    ...p.toObject(),

                    appointment_date:
                        p.appointment_id
                            ?.appointment_date,

                    customer_name:
                        p.appointment_id
                            ?.customer_id
                            ?.user_id
                            ?.name,

                    service_name:
                        p.appointment_id
                            ?.service_id
                            ?.name
                }));

            res.json({
                success: true,
                payments: formatted
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                    "Failed to get payments"
            });
        }
    }
);


// =====================================================
// DASHBOARD
// =====================================================

app.get(
    "/api/dashboard",
    authenticateToken,
    allowRoles("admin"),
    async (req, res) => {

        try {

            const customers =
                await User.countDocuments({
                    role: "customer"
                });

            const staff =
                await Staff.countDocuments({
                    status: "active"
                });

            const services =
                await Service.countDocuments({
                    status: "active"
                });

            const appointments =
                await Appointment.countDocuments({
                    status: {
                        $ne: "cancelled"
                    }
                });

            const pendingAppointments =
                await Appointment.countDocuments({
                    status: "pending"
                });

            const revenueResult =
                await Payment.aggregate([
                    {
                        $match: {
                            payment_status: "paid"
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            total: {
                                $sum: "$amount"
                            }
                        }
                    }
                ]);

            const revenue =
                revenueResult.length > 0
                    ? revenueResult[0].total
                    : 0;

            res.json({
                success: true,

                dashboard: {
                    customers,
                    staff,
                    services,
                    appointments,
                    pendingAppointments,
                    revenue
                }
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                message:
                    "Failed to load dashboard"
            });
        }
    }
);


// =====================================================
// SERVER
// =====================================================

const PORT =
    process.env.PORT || 5001;

connectDatabase()
    .then(async () => {
        await seedDemoData();
        await ensureDemoUsers();
        app.listen(
            PORT,
            "0.0.0.0",
            () => {
                console.log(`Salon Spa API running on port ${PORT}`);
            }
        );
    })
    .catch((error) => {
        console.error("Failed to initialize server:", error);
        process.exit(1);
    });

function inferServiceCategory(name = "") {
    const value = name.toLowerCase();
    if (value.includes("hair")) return "Hair";
    if (value.includes("facial")) return "Facial";
    if (value.includes("makeup")) return "Makeup";
    if (value.includes("nail") || value.includes("manicure") || value.includes("pedicure")) return "Nails";
    if (value.includes("wax")) return "Waxing";
    if (value.includes("mehndi") || value.includes("henna")) return "Mehndi";
    if (value.includes("spa") || value.includes("massage")) return "Spa";
    return "Other";
}

function toMinutes(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
}

function toTime(value) {
    const hours = Math.floor(value / 60).toString().padStart(2, "0");
    const minutes = (value % 60).toString().padStart(2, "0");
    return `${hours}:${minutes}`;
}

function isValidPakistanMobile(value = "") {
    return /^(03\d{2}-?\d{7})$/.test(value.trim());
}

function isValidBookingDate(value) {
    const date = new Date(`${value}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) && date >= today && !BOOKING_CONFIG.closedDays.includes(date.getDay());
}

function getBookingSlots(duration = BOOKING_CONFIG.slotMinutes) {
    const slots = [];
    for (let minutes = toMinutes(BOOKING_CONFIG.openingTime); minutes + duration <= toMinutes(BOOKING_CONFIG.closingTime); minutes += BOOKING_CONFIG.slotMinutes) {
        slots.push({ startTime: toTime(minutes), endTime: toTime(minutes + duration) });
    }
    return slots;
}