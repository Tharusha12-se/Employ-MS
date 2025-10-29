import express from "express";
import con from "../utils/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";

const router = express.Router();

// Add middleware to parse JSON bodies
router.use(express.json());
router.use(express.urlencoded({ extended: true }));

router.post('/adminlogin', (req, res) => {
    const sql = "SELECT * FROM admin WHERE email = ?";
    con.query(sql, [req.body.email], (err, result) => {
        if (err) return res.json({ loginStatus: false, Error: "Query Error" })
        if (result.length > 0) {
            // Check if password is hashed 
            const storedPassword = result[0].password;
            const inputPassword = req.body.password;
            
            if (storedPassword.startsWith('$2b$')) {
                // Compare hashed password
                bcrypt.compare(inputPassword, storedPassword, (err, response) => {
                    if (err) return res.json({ loginStatus: false, Error: "Password comparison error" });
                    if (response) {
                        const email = result[0].email;
                        const token = jwt.sign(
                            { role: "admin", email: email },
                            "jwt_secrey_key",
                            { expiresIn: '1d' }
                        );
                        res.cookie('token', token)
                        return res.json({ loginStatus: true })
                    } else {
                        return res.json({ loginStatus: false, Error: "Wrong email or password" })
                    }
                });
            } else {
                // Compare  password
                if (inputPassword === storedPassword) {
                    const email = result[0].email;
                    const token = jwt.sign(
                        { role: "admin", email: email },
                        "jwt_secrey_key",
                        { expiresIn: '1d' }
                    );
                    res.cookie('token', token)
                    return res.json({ loginStatus: true })
                } else {
                    return res.json({ loginStatus: false, Error: "Wrong email or password" })
                }
            }
        } else {
            return res.json({ loginStatus: false, Error: "Wrong email or password" })
        }
    })
})

// Add Category
router.post('/add_category', (req, res) => {
    const sql = "INSERT INTO category (`name`) VALUES (?)";
    con.query(sql, [req.body.category], (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error" })
        return res.json({ Status: true })
    })
})

//get category
router.get('/category', (req, res) => {
    const sql = "SELECT * FROM category"
    con.query(sql, (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error" })
        return res.json({ Status: true, Result: result })
    })
})

//image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'Public/Image')
    },
    filename: (req, file, cb) => {
        cb(null, file.fieldname + "_" + Date.now() + path.extname(file.originalname))
    }
})

const upload = multer({
    storage: storage
})

// Add Employee
router.post('/add_employee', upload.single('image'), (req, res) => {
    const sql = "INSERT INTO employee (name, email, password, salary, address, image, category_id) VALUES (?)";
    bcrypt.hash(req.body.password.toString(), 10, (err, hash) => {
        if (err) return res.json({ Status: false, Error: "Query Error" })

        const values = [
            req.body.name,
            req.body.email,
            hash,
            req.body.salary,
            req.body.address,
            req.file.filename,
            req.body.category_id
        ]
        con.query(sql, [values], (err, result) => {
            if (err) return res.json({ Status: false, Error: "Query Error" })
            console.log(err)
            return res.json({ Status: true, Result: result })
        })
    })
})

//get employee
router.get('/employee', (req, res) => {
    const sql = "SELECT * FROM employee"
    con.query(sql, (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error" })
        return res.json({ Status: true, Result: result })
    })
})

router.get('/employee/:id', (req, res) => {
    const id = req.params.id;
    //console.log(id)
    const sql = "SELECT * FROM employee WHERE id = ?"
    con.query(sql, [id], (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error" })
        return res.json({ Status: true, Result: result })
    })
})

// for edit employee
router.put('/edit_employee/:id', (req, res) => {
    const id = req.params.id;
    //console.log(id)
    const sql = `UPDATE employee set name= ?, email = ?, salary = ?, address = ? , category_id = ?
    Where id =?`

    const values = [
        req.body.name,
        req.body.email,
        req.body.salary,
        req.body.address,
        req.body.category_id
    ]

    con.query(sql, [...values, id], (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error"+err })
        return res.json({ Status: true, Result: result })
    })

})

//delete employee
router.delete('/delete_employee/:id', (req, res) => {
    const id = req.params.id;
    const sql = "delete from employee where id =? "
    con.query(sql, [id], (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error"+err })
        return res.json({ Status: true, Result: result })
    })
})

// Admin count
router.get('/admin_count', (req, res) => {
    const sql = "SELECT COUNT(id) as admin FROM admin";
    con.query(sql, (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error: " + err });
        return res.json({ Status: true, Result: result });
    });
});

// Employee count
router.get('/employee_count', (req, res) => {
    const sql = "SELECT COUNT(id) as employee FROM employee";
    con.query(sql, (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error: " + err });
        return res.json({ Status: true, Result: result });
    });
});

// Salary sum
router.get('/salary_sum', (req, res) => {
    const sql = "SELECT SUM(salary) as total_salary FROM employee";
    con.query(sql, (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error: " + err });
        return res.json({ Status: true, Result: result });
    });
});

//admin record
//admin record
router.get('/admin_record', (req, res) => {
    const sql = "select * from admin"
     con.query(sql, (err, result) => {
        if (err) return res.json({ Status: false, Error: "Query Error: " + err });
        return res.json({ Status: true, Result: result });
    });
})

// Get Admin Data
router.get('/admin', (req, res) => {
    const adminId = 1; // You should get this from session/token
    const sql = "SELECT email FROM admin WHERE id = ?";
    
    con.query(sql, [adminId], (err, result) => {
        if (err) {
            console.log("SQL Error:", err);
            return res.json({ Status: false, Error: "Query Error" });
        }
        if (result.length > 0) {
            return res.json({ Status: true, Result: result[0] });
        } else {
            return res.json({ Status: false, Error: "Admin not found" });
        }
    });
});

// Update Admin Password 
router.put('/update_admin_password', (req, res) => {
    console.log("Request body:", req.body);
    console.log("Request headers:", req.headers);

    // Check if req.body exists
    if (!req.body) {
        return res.json({ Status: false, Error: "Request body is undefined" });
    }

    const { currentPassword, newPassword } = req.body;

    // Validate required fields
    if (!currentPassword || !newPassword) {
        return res.json({ Status: false, Error: "Current password and new password are required" });
    }

    if (newPassword.length < 6) {
        return res.json({ Status: false, Error: "New password must be at least 6 characters long" });
    }

    const adminId = 1; 

    // get admin data
    const verifySql = "SELECT * FROM admin WHERE id = ?";
    con.query(verifySql, [adminId], (err, result) => {
        if (err) {
            console.log("SQL Error in verification:", err);
            return res.json({ Status: false, Error: "Database error during verification" });
        }

        if (result.length === 0) {
            console.log("Admin not found with ID:", adminId);
            return res.json({ Status: false, Error: "Admin not found" });
        }

        const adminData = result[0];
        const storedPassword = adminData.password;

        console.log("Found admin:", adminData.email);

        // Check if current password is stored as hash 
        const verifyPassword = (callback) => {
            if (storedPassword.startsWith('$2b$')) {
                // Password is hashed - use bcrypt.compare
                bcrypt.compare(currentPassword, storedPassword, (err, response) => {
                    if (err) {
                        console.log("Bcrypt compare error:", err);
                        callback(err, false);
                    } else {
                        callback(null, response);
                    }
                });
            } else {
                // Password is plain text - direct comparison
                console.log("Comparing plain text passwords");
                callback(null, currentPassword === storedPassword);
            }
        };

        // Verify current password
        verifyPassword((err, isMatch) => {
            if (err) {
                return res.json({ Status: false, Error: "Password verification error" });
            }

            if (!isMatch) {
                console.log("Current password is incorrect");
                return res.json({ Status: false, Error: "Current password is incorrect" });
            }

            console.log("Current password verified, hashing new password...");

            // Hash the new password
            bcrypt.hash(newPassword, 10, (err, hash) => {
                if (err) {
                    console.log("Bcrypt hash error:", err);
                    return res.json({ Status: false, Error: "Password hashing error" });
                }

                // Update the password with hash
                const updateSql = "UPDATE admin SET password = ? WHERE id = ?";
                console.log("Updating password in database...");
                
                con.query(updateSql, [hash, adminId], (err, result) => {
                    if (err) {
                        console.log("SQL Error in update:", err);
                        return res.json({ Status: false, Error: "Database error during update" });
                    }
                    
                    console.log("Password updated successfully for admin:", adminData.email);
                    return res.json({ 
                        Status: true, 
                        Message: "Password updated successfully" 
                    });
                });
            });
        });
    });
});

//logout
router.get('/logout', (req, res) => {
    res.clearCookie('token')
    return res.json({Status: true})
})

export { router as adminRouter };