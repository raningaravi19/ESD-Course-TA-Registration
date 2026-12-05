package com.academicerp.ta.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "course_ta",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_course_ta_course_student",
        columnNames = {"course_id", "student_id"}
    )
)
public class CourseTa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false, foreignKey = @ForeignKey(name = "fk_course_ta_course"))
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false, foreignKey = @ForeignKey(name = "fk_course_ta_student"))
    private Student student;

    public CourseTa() {
    }

    public CourseTa(Course course, Student student) {
        this.course = course;
        this.student = student;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Course getCourse() {
        return course;
    }

    public void setCourse(Course course) {
        this.course = course;
    }

    public Student getStudent() {
        return student;
    }

    public void setStudent(Student student) {
        this.student = student;
    }
}
