package com.factorysuite.dto;

import com.factorysuite.entity.ProcessEntity;
import com.factorysuite.entity.ProcessFlowEntity;
import lombok.*;

import java.time.LocalDateTime;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@ToString
@Builder
public class ProcessFlowDto {
    private int processFlowId;
    private int productId; // 제품ID
    private int sequence; // 공정순서
    private int processId; // 공정ID
    private String processCode; // 공정 코드
    private LocalDateTime createdDt; // 공정 생성일
    private LocalDateTime updatedDt; // 공정 수정일

    public ProcessFlowEntity processFlowToEntity(){

        return ProcessFlowEntity.builder()
                .processFlowId(this.processFlowId)
                .productId(this.productId)
                .sequence(this.sequence)
                .processId(this.processId)
                .processCode(this.processCode)
                .build();
    }
}
