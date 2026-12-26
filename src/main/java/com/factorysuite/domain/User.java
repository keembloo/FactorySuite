package com.factorysuite.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user")
@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String username;

    private String password;

    private String name;

    private String role;

    @Column(name = "work_center_id")
    private Integer workCenterId;

    @Column(name = "process_team_id")
    private Integer processTeamId;
}
