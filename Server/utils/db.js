import mysql from 'mysql2'; 

const conn = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Sltharusha1234", 
    database: "employeems"
});

conn.connect(function(err) {
    if(err) {
        console.log("Connection Failed", err);
    } else {
        console.log("Connected to database");
    }
});

export default conn;