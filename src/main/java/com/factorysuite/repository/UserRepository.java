package com.factorysuite.repository;

import com.factorysuite.domain.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    List<User> findByWorkCenterIdOrderByIdAsc(Integer workCenterId);
    List<User> findByProcessTeamIdOrderByIdAsc(Integer processTeamId);
    long countByWorkCenterId(Integer workCenterId);
    long countByProcessTeamId(Integer processTeamId);

    @Query("select u from User u where " +
            "(:keyword = '' or " +
            "(:key = 'username' and lower(u.username) like lower(concat('%', :keyword, '%'))) or " +
            "(:key = 'name' and lower(coalesce(u.name, '')) like lower(concat('%', :keyword, '%')))) " +
            "and (:role = '' or coalesce(u.role, case when u.username = 'admin' then 'ADMIN' else 'USER' end) = :role) " +
            "order by u.id asc")
    Page<User> searchUsers(
            @Param("key") String key,
            @Param("keyword") String keyword,
            @Param("role") String role,
            Pageable pageable);

}
