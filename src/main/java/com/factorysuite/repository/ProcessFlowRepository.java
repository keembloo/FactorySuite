package com.factorysuite.repository;

import com.factorysuite.entity.ProcessEntity;
import com.factorysuite.entity.ProcessFlowEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProcessFlowRepository extends JpaRepository<ProcessFlowEntity, Integer> {

    @Query(value =
            "select * from process_flow " +
                    " where product_id = :productId " ,
            nativeQuery = true)
    List<ProcessFlowEntity> findByprocessUse(@Param("productId") int productId);




}
