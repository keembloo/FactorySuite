package com.factorysuite.entity;

import com.factorysuite.dto.ProcessDto;
import com.factorysuite.dto.ProcessFlowDto;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "process_flow")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@ToString
@Builder
public class ProcessFlowEntity extends BaseTime{
    @Id
    @Column(name = "process_flow_id" , nullable = false)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int processFlowId;

    // 제품ID
    @Column(name = "product_id" , nullable = false)
    private int productId;

    // 공정순서
    @Column(name = "sequence", nullable = false)
    private int sequence;

    // 공정ID
    @Column(name = "process_id" , nullable = false)
    private int processId;

    // 공정코드
    @Column(name = "process_code" , nullable = true)
    private String processCode;


    public ProcessFlowDto processFlowToDto() {
        // 공정 등록, 수정, 삭제를 위한 dto 변환
        return ProcessFlowDto.builder()
                .processFlowId(this.processFlowId)
                .productId(this.productId)
                .sequence(this.sequence)
                .processId(this.processId)
                .processCode(this.processCode)
                .createdDt(this.getCreatedDt())
                .updatedDt(this.getUpdatedDt())
                .build();

    }


}
