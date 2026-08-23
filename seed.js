require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// =====================================================
// DATABASE
// =====================================================

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB connected");
        seedDatabase();
    })
    .catch((error) => {
        console.error("❌ MongoDB connection error:", error);
    });


// =====================================================
// SERVICE SCHEMA
// =====================================================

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
            required: true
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

const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    phone: String,
    role: String
});
const User = mongoose.model("User", userSchema);

const staffSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    specialization: String,
    service_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
    salary: Number,
    status: { type: String, default: "active" }
});
const Staff = mongoose.model("Staff", staffSchema);

const availabilitySchema = new mongoose.Schema({
    staff_id: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true },
    day_of_week: Number,
    start_time: String,
    end_time: String,
    break_start: String,
    break_end: String
});
const StaffAvailability = mongoose.model("StaffAvailability", availabilitySchema);


// =====================================================
// 22 SERVICES
// Based on available images
// =====================================================

const services = [

    // =========================
    // HAIR SERVICES
    // =========================

    {
        name: "Haircut",
        category: "Hair",
        description: "Professional haircut and styling",
        price: 1500,
        duration: 45,
        image: "haircut.jpg"
    },

    {
        name: "Hair Wash",
        category: "Hair",
        description: "Refreshing hair wash with shampoo and conditioning",
        price: 800,
        duration: 30,
        image: "hair-wash.jpg"
    },

    {
        name: "Hair Straightening",
        category: "Hair",
        description: "Professional hair straightening treatment",
        price: 4000,
        duration: 120,
        image: "hair-straightening.jpg"
    },

    {
        name: "Hair Rebonding",
        category: "Hair",
        description: "Professional hair rebonding treatment",
        price: 6000,
        duration: 180,
        image: "hair-rebonding.jpg"
    },

    {
        name: "Hair Coloring",
        category: "Hair",
        description: "Professional hair coloring service",
        price: 5000,
        duration: 120,
        image: "hair-coloring.jpg"
    },

    {
        name: "Highlights",
        category: "Hair",
        description: "Stylish hair highlights and color enhancement",
        price: 4500,
        duration: 120,
        image: "highlights.jpg"
    },

    {
        name: "Hair Spa",
        category: "Hair",
        description: "Nourishing and relaxing hair spa treatment",
        price: 2500,
        duration: 60,
        image: "hair-spa.jpg"
    },

    {
        name: "Scalp Treatment",
        category: "Hair",
        description: "Deep scalp cleansing and nourishing treatment",
        price: 2200,
        duration: 60,
        image: "scalp-treatment.jpg"
    },

    {
        name: "Deep Conditioning",
        category: "Hair",
        description: "Intensive deep conditioning treatment for smooth hair",
        price: 1800,
        duration: 45,
        image: "deep-conditioning.jpg"
    },


    // =========================
    // FACIAL SERVICES
    // =========================

    {
        name: "Classic Facial",
        category: "Facial",
        description: "Classic facial for clean and refreshed skin",
        price: 2000,
        duration: 60,
        image: "classic-facial.jpg"
    },

    {
        name: "Glow Facial",
        category: "Facial",
        description: "Brightening facial for a fresh glowing look",
        price: 3000,
        duration: 60,
        image: "glow-facial.jpg"
    },

    {
        name: "Hydrating Facial",
        category: "Facial",
        description: "Hydrating facial for refreshed and moisturized skin",
        price: 2800,
        duration: 60,
        image: "hydrating-facial.jpg"
    },

    {
        name: "Deep Cleansing Facial",
        category: "Facial",
        description: "Deep cleansing facial treatment",
        price: 2500,
        duration: 60,
        image: "deep-cleansing.jpg"
    },

    {
        name: "Anti-Aging Facial",
        category: "Facial",
        description: "Premium facial treatment for refreshed and youthful-looking skin",
        price: 3500,
        duration: 75,
        image: "anti-aging.jpg"
    },


    // =========================
    // NAIL SERVICES
    // =========================

    {
        name: "Manicure",
        category: "Nails",
        description: "Professional manicure treatment",
        price: 1200,
        duration: 45,
        image: "manicure.jpg"
    },

    {
        name: "Pedicure",
        category: "Nails",
        description: "Relaxing and refreshing pedicure treatment",
        price: 1500,
        duration: 50,
        image: "pedicure.jpg"
    },

    {
        name: "Gel Manicure",
        category: "Nails",
        description: "Long-lasting gel manicure treatment",
        price: 2200,
        duration: 60,
        image: "gel-manicure.jpg"
    },

    {
        name: "Gel Pedicure",
        category: "Nails",
        description: "Long-lasting gel pedicure treatment",
        price: 2500,
        duration: 60,
        image: "gel-pedicure.jpg"
    },

    {
        name: "Nail Art",
        category: "Nails",
        description: "Creative and stylish nail art designs",
        price: 1500,
        duration: 45,
        image: "nail-art.jpg"
    },


    // =========================
    // SPA & MASSAGE
    // =========================

    {
        name: "Full Body Massage",
        category: "Spa",
        description: "Relaxing full body massage treatment",
        price: 4000,
        duration: 90,
        image: "full-body-massage.jpg"
    },

    {
        name: "Salon Spa",
        category: "Spa",
        description: "Complete relaxing salon spa experience",
        price: 4500,
        duration: 90,
        image: "salon-spa.jpg"
    },


    // =========================
    // MAKEUP
    // =========================

    {
        name: "Engagement Makeup",
        category: "Makeup",
        description: "Elegant engagement makeup look for your special day",
        price: 7000,
        duration: 120,
        image: "engagement-makeup.jpg"
    }

];


// =====================================================
// SEED DATABASE
// =====================================================

async function seedDatabase() {

    try {

        console.log("🌱 Starting service seeding...");

        const operations = services.map((service) => ({
            updateOne: {
                filter: { name: service.name },
                update: { $set: service },
                upsert: true
            }
        }));

        const result = await Service.bulkWrite(operations);

        console.log(
            `✅ ${result.upsertedCount + result.modifiedCount} existing services updated or preserved`
        );

        const serviceDocuments = await Service.find({ status: "active" });
        const serviceIdsByCategory = serviceDocuments.reduce((groups, service) => {
            const category = service.category || "Other";
            groups[category] = groups[category] || [];
            groups[category].push(service._id);
            return groups;
        }, {});
        const staffSeed = [
            ["Sara Khan", "sara.khan", "Hair", "Senior Hair Stylist"],
            ["Ayesha Malik", "ayesha.malik", "Facial", "Skin Therapist"],
            ["Hina Ahmed", "hina.ahmed", "Makeup", "Makeup Artist"],
            ["Mariam Iqbal", "mariam.iqbal", "Nails", "Nail Technician"],
            ["Noor Fatima", "noor.fatima", "Spa", "Spa Therapist"],
            ["Zara Ali", "zara.ali", "Hair", "Hair Color Specialist"],
            ["Kiran Shah", "kiran.shah", "Facial", "Facial Specialist"],
            ["Laiba Raza", "laiba.raza", "Makeup", "Bridal Makeup Artist"],
            ["Iqra Saeed", "iqra.saeed", "Nails", "Nail Care Specialist"],
            ["Mehak Tariq", "mehak.tariq", "Spa", "Wellness Therapist"]
        ];
        const password = await bcrypt.hash("Staff123!", 10);
        for (const [name, slug, category, specialization] of staffSeed) {
            const email = `${slug}@aurelia.local`;
            const user = await User.findOneAndUpdate(
                { email },
                { $set: { name, email, password, phone: "0300123" + String(staffSeed.indexOf(staffSeed.find((item) => item[1] === slug)) + 1000), role: "staff" } },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            const staff = await Staff.findOneAndUpdate(
                { user_id: user._id },
                { $set: { specialization, service_ids: serviceIdsByCategory[category] || [], salary: 50000, status: "active" } },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            for (let day = 1; day <= 6; day += 1) {
                await StaffAvailability.updateOne(
                    { staff_id: staff._id, day_of_week: day },
                    { $set: { start_time: "09:00", end_time: "18:00", break_start: "13:00", break_end: "14:00" } },
                    { upsert: true }
                );
            }
        }
        console.log("✅ 10 staff accounts and weekly availability seeded");

        const demoPassword = await bcrypt.hash("Demo123!", 10);
        await User.findOneAndUpdate(
            { email: "admin@aurelia.local" },
            { $set: { name: "Aurelia Administrator", email: "admin@aurelia.local", password: demoPassword, phone: "03009990000", role: "admin" } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        await User.findOneAndUpdate(
            { email: "customer@aurelia.local" },
            { $set: { name: "Aurelia Customer", email: "customer@aurelia.local", password: demoPassword, phone: "03001112222", role: "customer" } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        console.log("✅ Demo customer and admin accounts seeded");

        console.log("🎉 Services seeded successfully!");

        process.exit(0);

    } catch (error) {

        console.error("❌ Seed failed:");
        console.error(error);

        process.exit(1);
    }
}