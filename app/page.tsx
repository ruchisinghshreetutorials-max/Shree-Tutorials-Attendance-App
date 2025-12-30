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
  return (
    <div style={{ padding: '40px 20px', fontFamily: '"Inter", sans-serif', color: '#1e293b', backgroundColor: '#f1f5f9', minHeight: '100vh' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto', backgroundColor: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        
        {/* BRANDING HEADER */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '30px' }}>
          <img 
            src="/Rectangular Logo.png" 
            alt="Shree Tutorials" 
            style={{ maxWidth: '280px', height: 'auto' }} 
          />
        </div>

        {/* CONTROL PANEL */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '14px', fontWeight: '600', color: '#64748b' }}>Select Class:</span>
            <select 
              value={className} 
              onChange={(e) => setClassName(e.target.value)}
              style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white', color: 'black' }}
            >
              <option value="9th Standard">9th Standard</option>
              <option value="10th Standard">10th Standard</option>
              <option value="11th Standard">11th Standard</option>
              <option value="12th Standard">12th Standard</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <input 
              type="text"
              placeholder="Full Student Name..."
              value={newName} 
              onChange={(e) => setNewName(e.target.value)} 
              style={{ flex: 1, padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', color: 'black' }}
            />
            <button 
              onClick={addStudent} 
              style={{ padding: '0 20px', backgroundColor: '#0ea5e9', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '600', cursor: 'pointer' }}
            >
              Add Student
            </button>
          </div>
        </div>

        {/* ATTENDANCE MARKING */}
        <div style={{ marginBottom: '50px' }}>
          <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>Mark Today's Attendance</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {students.map((student) => {
              const record = report.find((r) => r.student_id === student.id)
              const isMarked = !!record
              
              return (
                <div key={student.id} style={{ 
                  padding: '16px', 
                  borderRadius: '12px', 
                  border: '1px solid #e2e8f0', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  backgroundColor: isMarked ? '#f8fafc' : 'white'
                }}>
                  <span style={{ fontWeight: '600', color: isMarked ? '#94a3b8' : '#1e293b' }}>
                    {student.name}
                  </span>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      disabled={isMarked} 
                      onClick={() => markAttendance(student.id, 'Present')}
                      style={{ 
                        padding: '8px 16px', 
                        borderRadius: '8px', 
                        border: 'none',
                        backgroundColor: isMarked ? '#e2e8f0' : '#dcfce7',
                        color: isMarked ? '#94a3b8' : '#166534',
                        fontWeight: '700',
                        cursor: isMarked ? 'default' : 'pointer'
                      }}
                    >
                      Present
                    </button>
                    <button 
                      disabled={isMarked} 
                      onClick={() => markAttendance(student.id, 'Absent')}
                      style={{ 
                        padding: '8px 16px', 
                        borderRadius: '8px', 
                        border: 'none',
                        backgroundColor: isMarked ? '#e2e8f0' : '#fee2e2',
                        color: isMarked ? '#94a3b8' : '#991b1b',
                        fontWeight: '700',
                        cursor: isMarked ? 'default' : 'pointer'
                      }}
                    >
                      Absent
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* REPORT AREA FOR IMAGE EXPORT */}
        <div id="report-area" style={{ padding: '40px', backgroundColor: 'white', borderRadius: '16px', border: '2px solid #f1f5f9', textAlign: 'center' }}>
          {/* LOGO CONTAINER - This centers the logo */}
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    width: '100%', 
    marginBottom: '20px' 
  }}>
    <img 
      src="/Rectangular Logo.png" 
      alt="Logo" 
      style={{ 
        maxWidth: '220px', 
        height: 'auto',
        display: 'block' 
      }} 
    />
  </div>
          
          <div style={{ marginBottom: '30px' }}>
            <h1 style={{ margin: 0, color: '#0ea5e9', fontSize: '24px' }}>{className}</h1>
            <p style={{ margin: '4px 0', color: '#64748b', fontSize: '14px' }}>
              Attendance Report • {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
            <thead>
              <tr style={{ color: '#64748b', fontSize: '13px', textTransform: 'uppercase' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Student Name</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {report.map((record) => (
                <tr key={record.id} style={{ backgroundColor: '#f8fafc' }}>
                  <td style={{ padding: '12px 15px', textAlign: 'left', borderRadius: '8px 0 0 8px' }}>{record.students?.name}</td>
                  <td style={{ 
                    padding: '12px 15px', 
                    textAlign: 'right', 
                    borderRadius: '0 8px 8px 0', 
                    fontWeight: '800',
                    color: record.status === 'Present' ? '#16a34a' : '#dc2626'
                  }}>
                    {record.status.toUpperCase()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: '30px', fontSize: '11px', color: '#94a3b8' }}>
            Official Record from Shree Tutorials Digital Portal
          </div>
        </div>

        {/* EXPORT BUTTON */}
        <button 
          onClick={exportReportAsImage}
          style={{ marginTop: '20px', width: '100%', padding: '16px', backgroundColor: '#25d366', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '16px', cursor: 'pointer' }}
        >
          📸 Download Report Image for WhatsApp
        </button>
        
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button 
            onClick={clearTodaysAttendance} 
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '12px', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Reset Today's Records
          </button>
        </div>
      </div>
    </div>
  )
}