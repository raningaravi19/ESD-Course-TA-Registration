package com.academicerp.ta.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "faculty_courses",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_faculty_courses_faculty_course",
        columnNames = {"faculty", "course_id"}
    )
)
public class FacultyCourse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "faculty", nullable = false, foreignKey = @ForeignKey(name = "fk_faculty_courses_faculty"))
    private Employee faculty;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_id", nullable = false, foreignKey = @ForeignKey(name = "fk_faculty_courses_course"))
    private Course course;

    public FacultyCourse() {
    }

    public FacultyCourse(Employee faculty, Course course) {
        this.faculty = faculty;
        this.course = course;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Employee getFaculty() {
        return faculty;
    }

    public void setFaculty(Employee faculty) {
        this.faculty = faculty;
    }

    public Course getCourse() {
        return course;
    }

    public void setCourse(Course course) {
        this.course = course;
    }
}
