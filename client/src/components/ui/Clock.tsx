import {Stack} from "../layout/Stack.tsx";
import {useEffect, useState} from "react";
import {Text} from "./Text.tsx";

import "../../styles/components/Clock.css";

export const Clock = () => {
    const [timestamp, setTimestamp] = useState(new Date());

    const getFormattedDate = () => {
        const days = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
        const weekday = days[timestamp.getDay()];
        const day = String(timestamp.getDate()).padStart(2, '0');
        const month = String(timestamp.getMonth() + 1).padStart(2, '0');
        const hour = String(timestamp.getHours()).padStart(2, '0');
        const minute = String(timestamp.getMinutes()).padStart(2, '0');

        return { weekday, day, month, hour, minute };
    };

    const { weekday, day, month, hour, minute } = getFormattedDate();

    // time updater
    useEffect(() => {
        const intervalId = setInterval(() => {
            setTimestamp(new Date());
        }, 1000); // each second

        // break calls
        return () => {
            clearInterval(intervalId);
        };
    }, []); // launch timer only 1 time


    return (
        <Stack variant={"horizontal"}>
            <Text text={weekday} className={"weekday"} />
            <Stack variant={"vertical"}>
                <Stack variant={"horizontal"}>
                    <Text text={day} />.<Text text={month} />
                </Stack>
                <Stack variant={"horizontal"}>
                    <Text text={hour} />:<Text text={minute} />
                </Stack>
            </Stack>
        </Stack>
    );
};