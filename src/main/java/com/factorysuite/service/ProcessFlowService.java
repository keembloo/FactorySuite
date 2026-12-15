package com.factorysuite.service;

import com.factorysuite.dto.CustomerDto;
import com.factorysuite.dto.PageDto;
import com.factorysuite.dto.ProcessDto;
import com.factorysuite.dto.ProcessFlowDto;
import com.factorysuite.entity.ProcessEntity;
import com.factorysuite.entity.ProcessFlowEntity;
import com.factorysuite.repository.ProcessFlowRepository;
import com.factorysuite.repository.ProcessRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ProcessFlowService {
    @Autowired
    private ProcessFlowRepository processFlowRepository;
    @Autowired
    private ProcessRepository processRepository;

    /*

        //  등록
        @Transactional
        public boolean processInsert(ProcessDto processDto){
            // 등록된 공정명인지 우선 체크
            Optional<ProcessEntity> findProcessName = processRepository.
                    findByProcessName(processDto.getProcessName());
            // 없는 공정명이면 저장
            System.out.println("서비스 공정 등록 빈값확인 >>>>"+findProcessName.isEmpty());
            if (findProcessName.isEmpty()) {
                // 동시성 문제 해결 하기 위하여 먼저 저장후 공정코드 추가 저장
                System.out.println("processDto.getDeleteState    :   " +processDto.getDeleteState());
                ProcessEntity saveEntity = processRepository.save(processDto.processToEntity());
                // 저장후 id 번호 가져와서 공정 코드에 P001로 추가하여 다시 저장
                String code = String.format("P%03d", saveEntity.getProcessId());
                saveEntity.setProcessCode(code);
                saveEntity.setDeleteState("N"); //삭제여부 'N' 추가 저장
                ProcessEntity processEntity = processRepository.save(saveEntity);
                if (processEntity.getProcessId() >= 1) {
                    return true;
                }
                return false;
            }
            // 있는 공정명이면 실패
            else {return false;}
        }
    */
    // 전체 공정 조회
    @Transactional
    public List<ProcessDto> getAll(int productId ){
        System.out.println("실행한다 공정순서 조회 서비스.... ");
        //사용중인 모든공정을 불러오기

        // 선택된 제품에 이미 지정된 공정순서 불러오기

        List<ProcessEntity> optionalEntity = processRepository.findByprocessAllnotUse(productId);

        List<ProcessDto> processDtos = new ArrayList<>();
        optionalEntity.forEach( e ->{
            processDtos.add(e.processToDto()); // dto로 변환
        });

        return processDtos;
    }

    // 선택상품 공정조회
    @Transactional
    public List<ProcessFlowDto> getSelectProcess(int productId ){
        System.out.println("실행한다 공정순서 조회 서비스.... ");
        // 선택된 제품에 이미 지정된 공정순서 불러오기
        List<ProcessFlowEntity> optionalEntity = processFlowRepository.findByprocessUse(productId);

        List<ProcessFlowDto> processFlowDtos = new ArrayList<>();
        optionalEntity.forEach( e ->{
            processFlowDtos.add(e.processFlowToDto()); // dto로 변환
        });

        return processFlowDtos;
    }
/*

    // 수정
    @Transactional
    public boolean processUpdate( ProcessDto processDto ){
        System.out.println("서비스 시간 찾기 >>>>>"+ LocalDateTime.now());
        Optional<ProcessEntity> optionalEntity
                = processRepository.findById(processDto.getProcessId());    // dto에 담긴 번호를 조회
        if(optionalEntity.isPresent()){ // 있는 번호이면
            ProcessEntity processEntity = optionalEntity.get(); // 엔티티에 있는 데이터를 꺼냄
            processEntity.setProcessName(processDto.getProcessName());  // dto에 있는 데이터를 엔티티 각 필드에 맞게 저장
            processEntity.setUseYn(processDto.getUseYn());
            processEntity.setInspectionYn(processDto.getInspectionYn());
            return true;
        }
        return false;
    }

    //삭제
    @Transactional
    public boolean processDelete( int processId ){

        System.out.println("공정 삭제 서비스>>>>>"+processId);
        Optional<ProcessEntity> optionalEntity = processRepository.findById(processId); // 번호 조회
        if (optionalEntity.isPresent()) { // 있는 번호이면
            ProcessEntity processEntity = optionalEntity.get(); // 엔티티에 있는 데이터를 꺼냄
            processEntity.setDeleteState("Y");  // 삭제 여부를 "Y"로 저장
            return true;
        }
        return false;
    }*/
}
