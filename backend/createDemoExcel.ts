
import * as XLSX from 'xlsx';

const data = [
    {
        "Full Name": "Aarav Patel",
        "Email": "aarav.patel@example.com",
        "Student ID": "D24CE001",
        "Mobile Number": "9876543210",
        "Department": "CE",
        "Institute": "CSPIT"
    },
    {
        "Full Name": "Vivaan Shah",
        "Email": "vivaan.shah@example.com",
        "Student ID": "D24IT002",
        "Mobile Number": "9876543211",
        "Department": "IT",
        "Institute": "DEPSTAR"
    },
    {
        "Full Name": "Diya Sharma",
        "Email": "diya.sharma@example.com",
        "Student ID": "D24CE003",
        "Mobile Number": "9876543212",
        "Department": "CE",
        "Institute": "CSPIT"
    },
    {
        "Full Name": "Reyansh Gupta",
        "Email": "reyansh.gupta@example.com",
        "Student ID": "D24IT004",
        "Mobile Number": "9876543213",
        "Department": "IT",
        "Institute": "DEPSTAR"
    },
    {
        "Full Name": "Ananya Singh",
        "Email": "ananya.singh@example.com",
        "Student ID": "D24CE005",
        "Mobile Number": "9876543214",
        "Department": "CE",
        "Institute": "CSPIT"
    }
];

const workbook = XLSX.utils.book_new();
const worksheet = XLSX.utils.json_to_sheet(data);
XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

XLSX.writeFile(workbook, "d:/Degree/SEM-6/SGP/Medify2/backend/demo_students.xlsx");
console.log("Demo Excel file created.");
