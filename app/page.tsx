"use client"
import html2canvas from 'html2canvas'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function AttendancePage() {
  // 1. STATE SECTION
  const [className, setClassName] = useState('10th Standard')
  const [newName, setNewName] = useState('')
  const [students, setStudents] = useState<any[]>([])
  const [report, setReport] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // 2. FETCH DATA FUNCTION
  async function fetchData() {
    setLoading(true)
    try {
      const { data: studentData } = await supabase.from('students').select('*')
      setStudents(studentData || [])

      const today = new Date().toISOString().split('T')[0]

      const { data: attendanceData, error } = await supabase
        .from('attendance')
        .select(`
          id,
          status,
          student_id,
          date,
          students!student_id ( name )
        `)
        .eq('date', today)

      if (error) console.error("Report Error:", error)
      setReport(attendanceData || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // 3. LOGIC FUNCTIONS
  async function addStudent() {
    if (!newName.trim()) {
      alert("Please enter a name")
      return
    }

    try {
      const randomRoll = "R-" + Math.floor(100 + Math.random() * 900)
      const { error } = await supabase
        .from('students')
        .insert([{ name: newName, roll_number: randomRoll }])

      if (error) {
        alert("Database Error: " + error.message)
      } else {
        setNewName('')
        fetchData()
        alert("Student added successfully!")
      }
    } catch (err) {
      console.error(err)
    }
  }

  const exportReportAsImage = async () => {
    const element = document.getElementById('report-area')
    if (!element) return

    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
    })
    
    const image = canvas.toDataURL("image/png")
    const link = document.createElement('a')
    link.href = image
    link.download = `Attendance_Report_${new Date().toLocaleDateString()}.png`
    link.click()
  }

  async function markAttendance(studentId: any, status: string) {
    const today = new Date().toISOString().split('T')[0]
    const { error } = await supabase
      .from('attendance')
      .insert([{ student_id: studentId, status: status, date: today }])
    
    if (error) alert("Error marking attendance")
    else fetchData()
  }

  async function clearTodaysAttendance() {
    if (!confirm("Are you sure you want to clear today's records?")) return
    const today = new Date().toISOString().split('T')[0]
    const { error } = await supabase.from('attendance').delete().eq('date', today)

    if (error) alert("Error clearing records")
    else fetchData()
  }

  if (loading) return <p style={{ padding: '40px', textAlign: 'center' }}>Updating records...</p>

  // 4. THE UI (RETURN BLOCK)
  // 4. THE UI (RETURN BLOCK) - FULLY MOBILE OPTIMIZED
  return (
    <div style={{ 
      padding: '20px 10px', // Reduced padding for mobile edges
      fontFamily: '"Inter", sans-serif', 
      color: '#1e293b', 
      backgroundColor: '#f1f5f9', 
      minHeight: '100vh' 
    }}>
      <div style={{ 
        maxWidth: '700px', 
        margin: '0 auto', 
        backgroundColor: 'white', 
        padding: '20px', // Smaller padding inside the card for mobile
        borderRadius: '16px', 
        boxShadow: '0 10px 25px rgba(0,0,0,0.05)' 
      }}>
        
        {/* BRANDING HEADER */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <img 
            src="/Rectangular Logo.png" 
            alt="Shree Tutorials" 
            style={{ width: '100%', maxWidth: '250px', height: 'auto' }} 
          />
        </div>

        {/* CONTROL PANEL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '30px' }}>
          {/* Class Dropdown */}
          <div style={{ padding: '10px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontWeight: 'bold', fontSize: '14px' }}>Class:</label>
            <select 
              value={className} 
              onChange={(e) => setClassName(e.target.value)}
              style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontSize: '16px' }} // 16px prevents iOS zoom on focus
            >
              <option value="9th Standard">9th Standard</option>
              <option value="10th Standard">10th Standard</option>
              <option value="11th Standard">11th Standard</option>
              <option value="12th Standard">12th Standard</option>
            </select>
          </div>

          {/* Add Student Input & Button */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input 
              type="text"
              placeholder="New Student Name..."
              value={newName} 
              onChange={(e) => setNewName(e.target.value)} 
              style={{ padding: '12px', flex: '1 1 180px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '16px', color: 'black' }}
            />
            <button 
              onClick={addStudent} 
              style={{ padding: '12px', backgroundColor: '#0ea5e9', color: 'white', border: 'none', borderRadius: '10px', fontWeight: 'bold', flex: '1 1 80px' }}
            >
              Add
            </button>
          </div>
        </div>

        {/* ATTENDANCE MARKING SECTION */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ fontSize: '18px', marginBottom: '15px' }}>Mark Attendance</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {students.map((student) => {
              const record = report.find((r) => r.student_id === student.id);
              const isMarked = !!record;
              
              return (
                <div key={student.id} style={{ 
                  padding: '12px', 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0', 
                  display: 'flex', 
                  flexDirection: 'column', // Stack text over buttons on very small screens
                  gap: '10px',
                  backgroundColor: isMarked ? '#f8fafc' : 'white'
                }}>
                  <span style={{ fontWeight: '600', fontSize: '15px', color: isMarked ? '#94a3b8' : '#1e293b' }}>
                    {student.name}
                  </span>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      disabled={isMarked} 
                      onClick={() => markAttendance(student.id, 'Present')}
                      style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', backgroundColor: isMarked ? '#e2e8f0' : '#dcfce7', color: isMarked ? '#94a3b8' : '#166534', fontWeight: 'bold' }}
                    >
                      {record?.status === 'Present' ? '✓' : 'Present'}
                    </button>
                    <button 
                      disabled={isMarked} 
                      onClick={() => markAttendance(student.id, 'Absent')}
                      style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', backgroundColor: isMarked ? '#e2e8f0' : '#fee2e2', color: isMarked ? '#94a3b8' : '#991b1b', fontWeight: 'bold' }}
                    >
                      {record?.status === 'Absent' ? '✕' : 'Absent'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* REPORT AREA (WHATSAPP IMAGE) */}
        <div id="report-area" style={{ 
          padding: '20px', 
          backgroundColor: 'white', 
          borderRadius: '12px', 
          border: '1px solid #f1f5f9', 
          textAlign: 'center' 
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '15px' }}>
            <img src="/Rectangular Logo.png" alt="Logo" style={{ maxWidth: '180px', height: 'auto' }} />
          </div>
          <h2 style={{ margin: 0, color: '#0ea5e9', fontSize: '20px' }}>{className}</h2>
          <p style={{ margin: '5px 0', color: '#64748b', fontSize: '13px' }}>{new Date().toLocaleDateString('en-GB')}</p>
          
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
            <tbody>
              {report.map((record) => (
                <tr key={record.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '8px', textAlign: 'left', fontSize: '14px' }}>{record.students?.name}</td>
                  <td style={{ padding: '8px', textAlign: 'right', fontWeight: 'bold', color: record.status === 'Present' ? '#16a34a' : '#dc2626' }}>
                    {record.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* BIG MOBILE BUTTON */}
        <button 
          onClick={exportReportAsImage}
          style={{ 
            marginTop: '20px', 
            width: '100%', 
            padding: '18px', 
            backgroundColor: '#25d366', 
            color: 'white', 
            border: 'none', 
            borderRadius: '12px', 
            fontWeight: 'bold', 
            fontSize: '18px',
            boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)' 
          }}
        >
          📸 Download for WhatsApp
        </button>
        
        <button 
          onClick={clearTodaysAttendance} 
          style={{ width: '100%', marginTop: '20px', background: 'none', border: 'none', color: '#94a3b8', fontSize: '13px', textDecoration: 'underline' }}
        >
          Reset Today's Records
        </button>
      </div>
    </div>
  )
}